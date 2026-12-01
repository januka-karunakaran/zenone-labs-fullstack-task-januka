import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';

const SAFE_REQUEST_ID = /^[a-zA-Z0-9_-]{8,64}$/;

export type RequestWithContext = Request & { requestId?: string };

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: RequestWithContext, res: Response, next: NextFunction): void {
    const incomingId = req.header('x-request-id');
    const requestId =
      incomingId && SAFE_REQUEST_ID.test(incomingId)
        ? incomingId
        : randomUUID();

    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const startNs = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      const routeTemplate =
        (req.route as { path?: string } | undefined)?.path ??
        req.path ??
        'unknown';

      this.logger.log(
        JSON.stringify({
          requestId,
          method: req.method,
          route: routeTemplate,
          statusCode: res.statusCode,
          durationMs: Number(durationMs.toFixed(2)),
        }),
      );
    });

    next();
  }
}
