import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getDatabaseConfig } from './database.config';

export function getTypeOrmConfig(): TypeOrmModuleOptions {
  const dbConfig = getDatabaseConfig();

  return {
    type: 'mysql',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    entities: ['dist/**/*.entity{.ts,.js}'],
    synchronize: true,
    timezone: 'utc',
  };
}

export const typeormConnectionConfig = getTypeOrmConfig;
