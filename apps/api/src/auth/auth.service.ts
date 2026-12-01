import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SafeUserResponseDto } from './dto/auth-response.dto';
import { PasswordService } from './password.service';
import { SessionService } from './session.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly sessionService: SessionService,
  ) {}

  async register(dto: RegisterDto): Promise<SafeUserResponseDto> {
    const passwordHash = await this.passwordService.hash(dto.password);
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const user = await this.prisma.user.create({
          data: {
            name: dto.name,
            email: dto.email,
            passwordHash,
            role: Role.USER,
          },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
          },
        });
        return user;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2002') {
            throw new ConflictException({
              code: 'EMAIL_ALREADY_EXISTS',
              message: 'An account with this email already exists',
            });
          }
          if (error.code === 'P2034') {
            if (attempt < maxAttempts) {
              continue;
            }
            throw new ConflictException({
              code: 'REGISTRATION_CONFLICT',
              message: 'Registration conflict, please retry',
            });
          }
        }
        throw error;
      }
    }

    throw new ConflictException({
      code: 'REGISTRATION_CONFLICT',
      message: 'Registration conflict, please retry',
    });
  }

  async login(
    dto: LoginDto,
    existingToken?: string,
  ): Promise<{ user: SafeUserResponseDto; rawToken: string }> {
    const record = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
        createdAt: true,
      },
    });

    if (!record) {
      await this.passwordService.verifyDummy(dto.password);
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      });
    }

    const valid = await this.passwordService.verify(
      record.passwordHash,
      dto.password,
    );
    if (!valid) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      });
    }

    if (existingToken) {
      await this.sessionService.revokeByToken(existingToken);
    }

    const { rawToken } = await this.sessionService.createSession(record.id);

    return {
      rawToken,
      user: {
        id: record.id,
        email: record.email,
        name: record.name,
        role: record.role,
        createdAt: record.createdAt,
      },
    };
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessionService.revokeSession(sessionId);
  }
}
