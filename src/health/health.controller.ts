import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
  HealthIndicatorResult,
  HealthCheckResult,
  HealthCheckError,
} from '@nestjs/terminus';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: '健康检查接口' })
  @ApiResponse({
    status: 200,
    description: '所有检查项通过',
    schema: {
      example: {
        status: 'ok',
        info: {
          api: { status: 'up' },
          database: { status: 'up' },
          config: { status: 'up' },
        },
        error: {},
        details: {
          api: { status: 'up' },
          database: { status: 'up' },
          config: { status: 'up' },
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description: '部分或全部检查项失败',
  })
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.apiHealth(),
      () => this.db.pingCheck('database'),
      () => this.configHealth(),
    ]);
  }

  private apiHealth(): HealthIndicatorResult {
    return {
      api: {
        status: 'up',
        timestamp: new Date().toISOString(),
      },
    };
  }

  private configHealth(): HealthIndicatorResult {
    const requiredEnvVars = [
      'MYSQL_HOST',
      'MYSQL_PORT',
      'MYSQL_USER',
      'MYSQL_PASSWORD',
      'MYSQL_DATABASE',
      'API_PORT',
    ];

    const missing: string[] = [];
    requiredEnvVars.forEach((key) => {
      if (!process.env[key]) {
        missing.push(key);
      }
    });

    if (missing.length > 0) {
      const result: HealthIndicatorResult = {
        config: {
          status: 'down',
          message: `Missing environment variables: ${missing.join(', ')}`,
        },
      };
      throw new HealthCheckError('Config check failed', result);
    }

    return {
      config: {
        status: 'up',
        requiredEnvVars: requiredEnvVars.length,
      },
    };
  }
}
