import { PoolConfig } from "pg";

interface DatabaseConfig {
  username: string;
  password: string;
  database: string;
  host: string;
  port: number;
  dialect: "postgres";
  pool?: {
    max: number;
    min: number;
    idle: number;
  };
}

export const getDatabaseConfig = (): DatabaseConfig => {
  const {
    DB_USERNAME,
    DB_PASSWORD,
    DB_NAME,
    DB_HOST,
    DB_PORT,
    DB_POOL_MAX = "5",
    DB_POOL_MIN = "0",
    DB_POOL_IDLE = "10000",
  } = process.env;

  if (!DB_USERNAME || !DB_PASSWORD || !DB_NAME || !DB_HOST || !DB_PORT) {
    throw new Error("Missing required database configuration");
  }

  return {
    username: DB_USERNAME,
    password: DB_PASSWORD,
    database: DB_NAME,
    host: DB_HOST,
    port: parseInt(DB_PORT, 10),
    dialect: "postgres",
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
