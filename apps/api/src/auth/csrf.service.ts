import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';

@Injectable()
export class CsrfService {
  private readonly secret: string;

  constructor(private readonly configService: ConfigService) {
    this.secret = this.configService.get<string>('csrfSecret') ?? '';
  }

  generateToken(sessionId: string): string {
    return createHmac('sha256', this.secret)
      .update(sessionId)
      .digest('base64url');
  }

  verifyToken(sessionId: string, providedToken: string | undefined): boolean {
    if (!providedToken || !sessionId) {
      return false;
    }
    const expected = this.generateToken(sessionId);
    const expectedBuf = Buffer.from(expected, 'utf8');
    const providedBuf = Buffer.from(providedToken, 'utf8');
    if (expectedBuf.length !== providedBuf.length) {
      return false;
    }
    return timingSafeEqual(expectedBuf, providedBuf);
  }
}
