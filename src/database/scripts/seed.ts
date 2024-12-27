import { Pool } from "pg";
import { config } from "dotenv";
import { join } from "path";
import { readdir } from "fs/promises";

config({ path: ".env" });

const { DB_NAME, DB_USERNAME, DB_PASSWORD, DB_HOST, DB_PORT }: any =
  process.env;

async function seed() {
  const pool = new Pool({
    user: DB_USERNAME,
    host: DB_HOST,
    database: DB_NAME,
    password: DB_PASSWORD,
    port: parseInt(DB_PORT),
  });

  try {
    // Create seeds table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS seeds (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Read seed files
    const seedsDir = join(__dirname, "../seeders");
    const files = await readdir(seedsDir);
    const sqlFiles = files.filter((f) => f.endsWith(".sql"));

    // Get executed seeds
    const { rows: executedSeeds } = await pool.query("SELECT name FROM seeds");
    const executedFiles = executedSeeds.map((row) => row.name);

    // Execute pending seeds
    for (const file of sqlFiles) {
      if (!executedFiles.includes(file)) {
        console.log(`Executing seed: ${file}`);
        const seedPath = join(seedsDir, file);
        const { readFile } = require("fs/promises");
        const sql = await readFile(seedPath, "utf8");

        await pool.query("BEGIN");
        try {
          await pool.query(sql);
          await pool.query("INSERT INTO seeds (name) VALUES ($1)", [file]);
          await pool.query("COMMIT");
          console.log(`Seed ${file} completed successfully`);
        } catch (error) {
          await pool.query("ROLLBACK");
          console.error(`Error executing seed ${file}:`, error);
          throw error;
        }
      }
    }
  } catch (error) {
    console.error("Seeding failed:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

seed().catch(console.error);
