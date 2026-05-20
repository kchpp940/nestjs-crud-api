import { Test, TestingModule } from '@nestjs/testing';
import {
  HealthCheckService,
  TypeOrmHealthIndicator,
  HealthIndicatorResult,
  HealthCheckResult,
  HealthCheckError,
} from '@nestjs/terminus';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { HealthController } from '../health.controller';

class MockHealthCheckService {
  async check(indicators: (() => Promise<HealthIndicatorResult>)[]) {
    const info: Record<string, HealthIndicatorResult> = {};
    const error: Record<string, HealthIndicatorResult> = {};
    let status: 'ok' | 'error' = 'ok';

    for (const fn of indicators) {
      try {
        const result = await fn();
        const key = Object.keys(result)[0];
        info[key] = result[key];
      } catch (err) {
        if (err instanceof Error && 'causes' in err) {
          const causes = (err as any).causes;
          const key = Object.keys(causes)[0];
          error[key] = causes[key];
          status = 'error';
        } else {
          throw err;
        }
      }
    }

    return {
      status,
      info,
      error,
      details: { ...info, ...error },
    } as HealthCheckResult;
  }
}

class MockTypeOrmHealthIndicator {
  pingCheck(key: string): Promise<HealthIndicatorResult> {
    return Promise.resolve({ [key]: { status: 'up' } });
  }
}

describe('HealthController', () => {
  let controller: HealthController;
  let dbIndicator: TypeOrmHealthIndicator;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthCheckService,
          useClass: MockHealthCheckService,
        },
        {
          provide: TypeOrmHealthIndicator,
          useClass: MockTypeOrmHealthIndicator,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    dbIndicator = module.get<TypeOrmHealthIndicator>(TypeOrmHealthIndicator);
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.MYSQL_HOST;
    delete process.env.MYSQL_PORT;
    delete process.env.MYSQL_USER;
    delete process.env.MYSQL_PASSWORD;
    delete process.env.MYSQL_DATABASE;
    delete process.env.API_PORT;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check() - all healthy', () => {
    it('should return status ok when API, DB, and config are all healthy', async () => {
      process.env.MYSQL_HOST = 'localhost';
      process.env.MYSQL_PORT = '3306';
      process.env.MYSQL_USER = 'user';
      process.env.MYSQL_PASSWORD = 'pass';
      process.env.MYSQL_DATABASE = 'db';
      process.env.API_PORT = '3000';

      const result = await controller.check();

      expect(result.status).toBe('ok');
      expect(result.details.api.status).toBe('up');
      expect(result.details.database.status).toBe('up');
      expect(result.details.config.status).toBe('up');
      expect(Object.keys(result.error).length).toBe(0);
    });
  });

  describe('check() - database unavailable', () => {
    it('should return status error when database is down', async () => {
      process.env.MYSQL_HOST = 'localhost';
      process.env.MYSQL_PORT = '3306';
      process.env.MYSQL_USER = 'user';
      process.env.MYSQL_PASSWORD = 'pass';
      process.env.MYSQL_DATABASE = 'db';
      process.env.API_PORT = '3000';

      jest.spyOn(dbIndicator, 'pingCheck').mockImplementationOnce(() => {
        throw new HealthCheckError('Database ping failed', {
          database: { status: 'down', message: 'connection refused' },
        });
      });

      const result = await controller.check();

      expect(result.status).toBe('error');
      expect(result.details.api.status).toBe('up');
      expect(result.details.database.status).toBe('down');
      expect(result.details.config.status).toBe('up');
      expect(result.error.database).toBeDefined();
    });
  });

  describe('check() - config missing', () => {
    it('should return status error when required env vars are missing', async () => {
      const result = await controller.check();

      expect(result.status).toBe('error');
      expect(result.details.api.status).toBe('up');
      expect(result.details.config.status).toBe('down');
      expect(result.error.config).toBeDefined();
      expect(result.error.config.message).toContain(
        'Missing environment variables',
      );
    });

    it('should report which env vars are missing', async () => {
      process.env.MYSQL_HOST = 'localhost';
      delete process.env.MYSQL_PORT;
      process.env.MYSQL_USER = 'user';
      delete process.env.MYSQL_PASSWORD;
      process.env.MYSQL_DATABASE = 'db';
      delete process.env.API_PORT;

      const result = await controller.check();

      expect(result.status).toBe('error');
      expect(result.details.config.status).toBe('down');
      const message = result.error.config.message as string;
      expect(message).toContain('MYSQL_PORT');
      expect(message).toContain('MYSQL_PASSWORD');
      expect(message).toContain('API_PORT');
    });
  });
});
