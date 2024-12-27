import { Pool } from "pg";
import { getDatabaseConfig, createPoolConfig } from "../config/database";

class DatabaseConnection {
  private static instance: DatabaseConnection;
  private pool: Pool | null = null;

  private constructor() {}

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public async getPool(): Promise<Pool> {
    if (!this.pool) {
      const config = getDatabaseConfig();
      this.pool = new Pool(createPoolConfig(config));

      // Error handling
      this.pool.on("error", (err) => {
        console.error("Unexpected error on idle client", err);
        process.exit(-1);
      });
    }
    return this.pool;
  }

  public async closePool(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}

export const db = DatabaseConnection.getInstance();
