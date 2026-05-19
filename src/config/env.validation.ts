import { plainToInstance } from 'class-transformer';
import { IsString, IsNumber, IsEnum, IsDefined, validateSync } from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsDefined()
  @IsNumber()
  API_PORT: number;

  @IsDefined()
  @IsString()
  MYSQL_HOST: string;

  @IsDefined()
  @IsNumber()
  MYSQL_PORT: number;

  @IsDefined()
  @IsString()
  MYSQL_USER: string;

  @IsDefined()
  @IsString()
  MYSQL_PASSWORD: string;

  @IsDefined()
  @IsString()
  MYSQL_DATABASE: string;

  @IsDefined()
  @IsString()
  MYSQL_ROOT_PASSWORD: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors.map((error) => {
      const constraints = Object.values(error.constraints || {}).join(', ');
      return `  - ${error.property}: ${constraints}`;
    });

    const missingVars = errors
      .filter((e) =>
        Object.keys(e.constraints || {}).some((k) =>
          k.includes('isDefined') || k.includes('isNotEmpty'),
        ),
      )
      .map((e) => e.property);

    let errorMessage = '\n\n========================================\n';
    errorMessage += '  ❌ 环境配置校验失败\n';
    errorMessage += '========================================\n\n';

    if (missingVars.length > 0) {
      errorMessage += '缺少以下必需的环境变量:\n';
      errorMessage += missingVars.map((v) => `  - ${v}`).join('\n');
      errorMessage += '\n\n';
    }

    errorMessage += '详细错误信息:\n';
    errorMessage += errorMessages.join('\n');
    errorMessage += '\n\n';
    errorMessage += '请检查 .env 文件是否存在且配置正确。\n';
    errorMessage += '如需参考，请查看项目根目录下的 .env.example 文件。\n\n';

    throw new Error(errorMessage);
  }

  return validatedConfig;
}
