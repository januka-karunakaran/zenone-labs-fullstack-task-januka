import { ConfigService } from '@nestjs/config';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './guards/roles.guard';
import { PasswordService } from './password.service';
import { SessionService } from './session.service';
import { PrismaService } from '../prisma/prisma.service';

describe('Auth unit tests', () => {
  it('hashes and verifies passwords with Argon2id without trimming', async () => {
    const svc = new PasswordService();
    const raw = '  padded-password-1234  ';
    const hash = await svc.hash(raw);
    expect(hash.startsWith('$argon2id$')).toBe(true);
    await expect(svc.verify(hash, raw)).resolves.toBe(true);
    await expect(svc.verify(hash, raw.trim())).resolves.toBe(false);
  });

  it('sets Secure cookie attribute in production and omits it in development', () => {
    const prismaMock = {} as PrismaService;
    const prodConfig = {
      get: (key: string) =>
        key === 'nodeEnv'
          ? 'production'
          : key === 'sessionCookieName'
            ? '__Host-taskflow_session'
            : 24,
    } as ConfigService;
    const prodSessions = new SessionService(prismaMock, prodConfig);
    expect(prodSessions.getCookieOptions()).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });

    const devConfig = {
      get: (key: string) =>
        key === 'nodeEnv'
          ? 'development'
          : key === 'sessionCookieName'
            ? 'taskflow_session'
            : 24,
    } as ConfigService;
    const devSessions = new SessionService(prismaMock, devConfig);
    expect(devSessions.getCookieOptions()).toMatchObject({
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });
  });

  it('enforces RolesGuard for USER vs ADMIN', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([Role.ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const userCtx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: Role.USER } }),
      }),
    } as never;
    expect(() => guard.canActivate(userCtx)).toThrow(ForbiddenException);

    const adminCtx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: Role.ADMIN } }),
      }),
    } as never;
    expect(guard.canActivate(adminCtx)).toBe(true);
  });
});
