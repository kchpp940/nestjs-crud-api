export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

const requiredEnvVars = [
  'MYSQL_HOST',
  'MYSQL_PORT',
  'MYSQL_USER',
  'MYSQL_PASSWORD',
  'MYSQL_DATABASE',
] as const;

function validatePort(portStr: string | undefined): number {
  if (portStr === undefined || portStr.trim() === '') {
    throw new Error('MYSQL_PORT is empty or not set.');
  }

  const port = parseInt(portStr, 10);

  if (isNaN(port)) {
    throw new Error(
      `MYSQL_PORT value "${portStr}" is not a valid number.`,
    );
  }

  if (!Number.isInteger(port)) {
    throw new Error(
      `MYSQL_PORT value "${portStr}" must be an integer.`,
    );
  }

  if (port <= 0) {
    throw new Error(
      `MYSQL_PORT value ${port} is invalid. Port must be a positive integer.`,
    );
  }

  if (port > 65535) {
    throw new Error(
      `MYSQL_PORT value ${port} is invalid. Port must be <= 65535.`,
    );
  }

  return port;
}

export function getDatabaseConfig(): DatabaseConfig {
  const missingEnvVars = requiredEnvVars.filter(
    (key) => !process.env[key],
  );

  if (missingEnvVars.length > 0) {
    throw new Error(
      `Missing required MySQL environment variables: ${missingEnvVars.join(', ')}. ` +
      `Please ensure these are set in your .env file.`,
    );
  }

  return {
    host: process.env.MYSQL_HOST!,
    port: validatePort(process.env.MYSQL_PORT),
    username: process.env.MYSQL_USER!,
    password: process.env.MYSQL_PASSWORD!,
    database: process.env.MYSQL_DATABASE!,
  };
}
