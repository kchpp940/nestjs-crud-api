import { BusinessException } from '../common/errors/business.exception';
import { LoggerService } from '../common/logger/logger.service';
import { ErrorResponseFactory } from '../common/factories/error-response.factory';

const REQUIRED_ENV_VARS = [
  'API_PORT',
  'MYSQL_HOST',
  'MYSQL_PORT',
  'MYSQL_USER',
  'MYSQL_PASSWORD',
  'MYSQL_DATABASE',
  'MYSQL_ROOT_PASSWORD',
] as const;

export type RequiredEnvVar = typeof REQUIRED_ENV_VARS[number];

export function validateConfig(logger: LoggerService): void {
  const missingVars: string[] = [];
  const invalidVars: { name: string; reason: string }[] = [];

  for (const envVar of REQUIRED_ENV_VARS) {
    const value = process.env[envVar];

    if (!value || value.trim() === '') {
      missingVars.push(envVar);
      continue;
    }

    if (envVar === 'MYSQL_PORT' || envVar === 'API_PORT') {
      const port = parseInt(value, 10);
      if (isNaN(port) || port < 1 || port > 65535) {
        invalidVars.push({ name: envVar, reason: '必须是 1-65535 之间的有效端口号' });
      }
    }
  }

  if (missingVars.length > 0) {
    const exception = BusinessException.configMissing(missingVars.join(', '));
    const errorResponse = ErrorResponseFactory.fromBusinessException(exception);
    logger.error(
      `[ConfigError] ${exception.code}: ${exception.message}`,
      undefined,
      {
        context: 'ConfigValidator',
        error: errorResponse,
      },
    );
    throw exception;
  }

  if (invalidVars.length > 0) {
    const errorDetails = invalidVars
      .map((v) => `${v.name}: ${v.reason}`)
      .join('; ');
    const exception = BusinessException.paramInvalid('环境变量', errorDetails);
    const errorResponse = ErrorResponseFactory.fromBusinessException(exception);
    logger.error(
      `[ConfigError] ${exception.code}: ${exception.message}`,
      undefined,
      {
        context: 'ConfigValidator',
        error: errorResponse,
      },
    );
    throw exception;
  }

  logger.log('所有环境变量校验通过', {
    context: 'ConfigValidator',
    validatedVars: REQUIRED_ENV_VARS,
  });
}
