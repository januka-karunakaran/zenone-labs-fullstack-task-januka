import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Liveness check' })
  @ApiOkResponse({
    description: 'API process is alive',
    schema: {
      example: {
        status: 'ok',
        service: 'taskflow-api',
        timestamp: '2026-12-01T08:50:00.000Z',
      },
    },
  })
  getLiveness(): { status: string; service: string; timestamp: string } {
    return {
      status: 'ok',
      service: 'taskflow-api',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness check (verifies PostgreSQL connectivity)' })
  @ApiOkResponse({
    description: 'API process and PostgreSQL are ready',
  })
  @ApiServiceUnavailableResponse({
    description: 'PostgreSQL is unreachable or timed out',
  })
  async getReadiness(): Promise<{
    status: string;
    service: string;
    checks: { database: string };
    timestamp: string;
  }> {
    const dbReady = await this.prisma.checkReadiness(2000);
    if (!dbReady) {
      throw new ServiceUnavailableException({
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database readiness check failed',
      });
    }

    return {
      status: 'ready',
      service: 'taskflow-api',
      checks: { database: 'ok' },
      timestamp: new Date().toISOString(),
    };
  }
}
