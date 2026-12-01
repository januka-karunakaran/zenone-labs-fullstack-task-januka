import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { CookieOptions } from 'express';
import { PrismaService } from '../prisma/prisma.service';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
  sessionId: string;
}

@Injectable()
export class SessionService {
  private readonly cookieName: string;
  private readonly ttlHours: number;
  private readonly isProduction: boolean;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.cookieName =
      this.configService.get<string>('sessionCookieName') ?? 'taskflow_session';
    this.ttlHours = this.configService.get<number>('sessionTtlHours') ?? 24;
    this.isProduction =
      this.configService.get<string>('nodeEnv') === 'production';
  }

  getCookieName(): string {
    return this.cookieName;
  }

  hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  async createSession(
    userId: string,
  ): Promise<{ rawToken: string; sessionId: string; expiresAt: Date }> {
    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + this.ttlHours * 60 * 60 * 1000);

    const session = await this.prisma.session.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
      select: { id: true, expiresAt: true },
    });

    return {
      rawToken,
      sessionId: session.id,
      expiresAt: session.expiresAt,
    };
  }

  async validateSession(rawToken: string): Promise<AuthenticatedUser | null> {
    if (!rawToken || rawToken.length < 16) {
      return null;
    }

    const tokenHash = this.hashToken(rawToken);
    const now = new Date();

    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        expiresAt: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!session || session.revokedAt !== null || session.expiresAt <= now) {
      return null;
    }

    return {
      ...session.user,
      sessionId: session.id,
    };
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeByToken(rawToken: string): Promise<void> {
    if (!rawToken) {
      return;
    }
    const tokenHash = this.hashToken(rawToken);
    await this.prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  getCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: this.ttlHours * 60 * 60 * 1000,
    };
  }

  getClearCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'lax',
      path: '/',
    };
  }
}
