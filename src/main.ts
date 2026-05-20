import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggerService } from './common/logger/logger.service';
import { validateConfig } from './config/config-validator';
import { ValidationError } from 'class-validator';

const startupLogger = new LoggerService();

function extractFirstValidationError(errors: ValidationError[]): string {
  if (errors.length === 0) return '参数验证失败';

  const firstError = errors[0];
  const constraints = firstError.constraints;

  if (constraints) {
    const firstConstraint = Object.values(constraints)[0];
    return firstConstraint;
  }

  if (firstError.children && firstError.children.length > 0) {
    return extractFirstValidationError(firstError.children);
  }

  return `${firstError.property} 参数无效`;
}

async function bootstrap() {
  try {
    validateConfig(startupLogger);
  } catch (error) {
    startupLogger.error(
      '配置校验失败，应用启动终止',
      (error as Error).stack,
      { context: 'Bootstrap' },
    );
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(LoggerService);
  app.useLogger(logger);

  app.enableCors();
  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      disableErrorMessages: false,
      exceptionFactory: (errors: ValidationError[]) => {
        const message = extractFirstValidationError(errors);
        return new BadRequestException(message);
      },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(logger));

  const config = new DocumentBuilder()
    .setTitle('Products Demo API')
    .setDescription(
      'A REST API using Nestjs to create CRUD operations on products table',
    )
    .setVersion('1.0')
    .addTag('products')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.API_PORT || 5000;
  logger.log(`Application is running on port ${port}`, {
    context: 'Bootstrap',
  });

  await app.listen(port);
}
bootstrap();
