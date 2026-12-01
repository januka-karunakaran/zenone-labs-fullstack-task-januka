import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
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
  @ApiOperation({ summary: 'Readiness check' })
  @ApiOkResponse({
    description: 'API process is ready',
  })
  getReadiness(): {
    status: string;
    service: string;
    checks: { config: string };
    timestamp: string;
  } {
    return {
      status: 'ready',
      service: 'taskflow-api',
      checks: { config: 'ok' },
      timestamp: new Date().toISOString(),
    };
  }
}
