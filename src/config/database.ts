import { PoolConfig } from "pg";

interface DatabaseConfig {
  username: string;
  password: string;
  database: string;
  host: string;
  port: number;
  pool?: {
    max: number;
    min: number;
    idle: number;
  };
}

export const getDatabaseConfig = (type: string = "user"): DatabaseConfig => {
  // Different environment variables for different user types
  const {
    [`DB_${type.toUpperCase()}_USERNAME`]: username = process.env.DB_USERNAME,
    [`DB_${type.toUpperCase()}_PASSWORD`]: password = process.env.DB_PASSWORD,
    [`DB_${type.toUpperCase()}_NAME`]: database = process.env.DB_NAME,
    DB_HOST,
    DB_PORT,
    DB_POOL_MAX = "5",
    DB_POOL_MIN = "0",
    DB_POOL_IDLE = "10000",
  } = process.env;

  if (!username || !password || !database || !DB_HOST || !DB_PORT) {
    throw new Error(`Missing required database configuration for ${type}`);
  }

  return {
    username,
    password,
    database,
    host: DB_HOST,
    port: parseInt(DB_PORT, 10),
    pool: {
      max: parseInt(DB_POOL_MAX, 10),
      min: parseInt(DB_POOL_MIN, 10),
      idle: parseInt(DB_POOL_IDLE, 10),
    },
  };
};

export const createPoolConfig = (config: DatabaseConfig): PoolConfig => {
  return {
    user: config.username,
    password: config.password,
    host: config.host,
    database: config.database,
    port: config.port,
    max: config.pool?.max,
    idleTimeoutMillis: config.pool?.idle,
  };
};
