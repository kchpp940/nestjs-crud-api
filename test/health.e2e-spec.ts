import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import {
  TerminusModule,
  TypeOrmHealthIndicator,
  HealthCheckError,
} from '@nestjs/terminus';
import * as request from 'supertest';
import { HealthController } from '../src/health/health.controller';

describe('HealthController (e2e)', () => {
  let app: INestApplication;
  let pingCheckMock: jest.Mock;

  const originalEnv = { ...process.env };

  beforeEach(async () => {
    pingCheckMock = jest.fn();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [HealthController],
    })
      .overrideProvider(TypeOrmHealthIndicator)
      .useValue({ pingCheck: pingCheckMock })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    process.env = { ...originalEnv };
    await app.close();
  });

  describe('GET /health', () => {
    it('should return 200 OK when all checks pass', async () => {
      process.env.MYSQL_HOST = 'localhost';
      process.env.MYSQL_PORT = '3306';
      process.env.MYSQL_USER = 'user';
      process.env.MYSQL_PASSWORD = 'pass';
      process.env.MYSQL_DATABASE = 'db';
      process.env.API_PORT = '3000';

      pingCheckMock.mockResolvedValueOnce({
        database: { status: 'up' },
      });

      const response = await request(app.getHttpServer()).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body.details.api.status).toBe('up');
      expect(response.body.details.database.status).toBe('up');
      expect(response.body.details.config.status).toBe('up');
    });

    it('should return 503 Service Unavailable when database is down', async () => {
      process.env.MYSQL_HOST = 'localhost';
      process.env.MYSQL_PORT = '3306';
      process.env.MYSQL_USER = 'user';
      process.env.MYSQL_PASSWORD = 'pass';
      process.env.MYSQL_DATABASE = 'db';
      process.env.API_PORT = '3000';

      pingCheckMock.mockImplementationOnce(() => {
        throw new HealthCheckError('Database ping failed', {
          database: { status: 'down', message: 'connection refused' },
        });
      });

      const response = await request(app.getHttpServer()).get('/health');

      expect(response.status).toBe(503);
      expect(response.body.status).toBe('error');
      expect(response.body.details.api.status).toBe('up');
      expect(response.body.details.database.status).toBe('down');
      expect(response.body.details.config.status).toBe('up');
      expect(response.body.error.database).toBeDefined();
    });

    it('should return 503 Service Unavailable when config is missing', async () => {
      delete process.env.MYSQL_HOST;
      delete process.env.MYSQL_PORT;
      delete process.env.MYSQL_USER;
      delete process.env.MYSQL_PASSWORD;
      delete process.env.MYSQL_DATABASE;
      delete process.env.API_PORT;

      pingCheckMock.mockResolvedValueOnce({
        database: { status: 'up' },
      });

      const response = await request(app.getHttpServer()).get('/health');

      expect(response.status).toBe(503);
      expect(response.body.status).toBe('error');
      expect(response.body.details.api.status).toBe('up');
      expect(response.body.details.config.status).toBe('down');
      expect(response.body.error.config).toBeDefined();
      expect(response.body.error.config.message).toContain(
        'Missing environment variables',
      );
    });
  });
});
