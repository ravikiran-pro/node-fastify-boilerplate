import { Pool } from "pg";
import { config } from "dotenv";
import { join } from "path";
import { readdir } from "fs/promises";

config({ path: ".env" });

const { DB_NAME, DB_USERNAME, DB_PASSWORD, DB_HOST, DB_PORT }: any =
  process.env;

async function migrate() {
  const pool = new Pool({
    user: DB_USERNAME,
    host: DB_HOST,
    database: DB_NAME,
    password: DB_PASSWORD,
    port: parseInt(DB_PORT),
  });

  try {
    // Create migrations table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Read migration files
    const migrationsDir = join(__dirname, "../migrations");
    const files = await readdir(migrationsDir);
    const sqlFiles = files.filter((f) => f.endsWith(".sql"));

    // Get executed migrations
    const { rows: executedMigrations } = await pool.query(
      "SELECT name FROM migrations"
    );
    const executedFiles = executedMigrations.map((row) => row.name);

    // Execute pending migrations
    for (const file of sqlFiles) {
      if (!executedFiles.includes(file)) {
        console.log(`Executing migration: ${file}`);
        const migrationPath = join(migrationsDir, file);
        const { readFile } = require("fs/promises");
        const sql = await readFile(migrationPath, "utf8");

        await pool.query("BEGIN");
        try {
          await pool.query(sql);
          await pool.query("INSERT INTO migrations (name) VALUES ($1)", [file]);
          await pool.query("COMMIT");
          console.log(`Migration ${file} completed successfully`);
        } catch (error) {
          await pool.query("ROLLBACK");
          console.error(`Error executing migration ${file}:`, error);
          throw error;
        }
      }
    }
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

migrate().catch(console.error);
