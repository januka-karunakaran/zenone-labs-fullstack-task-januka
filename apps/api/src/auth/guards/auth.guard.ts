import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { AuthenticatedRequest } from '../decorators/current-user.decorator';
import { SessionService } from '../session.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionService: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const response = context.switchToHttp().getResponse<Response>();

    if (!isPublic) {
      response.setHeader('Cache-Control', 'no-store');
    }

    if (isPublic) {
      return true;
    }

    const cookieName = this.sessionService.getCookieName();
    const cookies = request.cookies as Record<string, string> | undefined;
    const rawToken = cookies?.[cookieName];

    if (!rawToken) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    const user = await this.sessionService.validateSession(rawToken);
    if (!user) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Session is invalid, expired, or revoked',
      });
    }

    request.user = user;
    return true;
  }
}
