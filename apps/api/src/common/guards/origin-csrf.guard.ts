import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { CsrfService } from '../../auth/csrf.service';
import { SKIP_CSRF_KEY } from '../../auth/decorators/auth.decorators';
import { AuthenticatedRequest } from '../../auth/decorators/current-user.decorator';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

@Injectable()
export class OriginCsrfGuard implements CanActivate {
  private readonly allowedOrigins: Set<string>;

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly csrfService: CsrfService,
  ) {
    const origins = this.configService.get<string[]>('allowedOrigins') ?? [];
    this.allowedOrigins = new Set(origins);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!MUTATING_METHODS.has(request.method.toUpperCase())) {
      return true;
    }

    const origin = request.header('origin');
    if (!origin || !this.allowedOrigins.has(origin)) {
      throw new ForbiddenException({
        code: 'ORIGIN_NOT_ALLOWED',
        message: 'Request origin is missing or not allowed',
      });
    }

    const skipCsrf = this.reflector.getAllAndOverride<boolean>(SKIP_CSRF_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skipCsrf) {
      return true;
    }

    const sessionId = request.user?.sessionId;
    const csrfToken = request.header('x-csrf-token');

    if (!sessionId || !this.csrfService.verifyToken(sessionId, csrfToken)) {
      throw new ForbiddenException({
        code: 'INVALID_CSRF_TOKEN',
        message: 'Invalid or missing CSRF token',
      });
    }

    return true;
  }
}
