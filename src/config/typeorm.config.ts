import { TypeOrmModuleOptions } from '@nestjs/typeorm';

const port: number = parseInt(<string>process.env.MYSQL_PORT) || 3306;
const isDevelopment = process.env.NODE_ENV === 'development';
const useSynchronize = process.env.TYPEORM_USE_SYNCHRONIZE === 'true';

export const typeormConnectionConfig: TypeOrmModuleOptions = {
  type: 'mysql',
  host: process.env.MYSQL_HOST,
  port: port,
  username: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  entities: ['dist/**/*.entity{.ts,.js}'],
  synchronize: useSynchronize,
  migrations: ['dist/migrations/**/*{.ts,.js}'],
  migrationsRun: !useSynchronize,
  migrationsTransactionMode: 'each',
  timezone: 'utc',
  logging: isDevelopment,
};
