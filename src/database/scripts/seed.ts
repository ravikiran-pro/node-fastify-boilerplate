import { readdir, readFile } from "fs/promises";
import { join } from "path";
import { db } from "../connection";

async function seed() {
  const pool = await db.getPool();

  try {
    // Create seeders table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS seeders (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Read seeder files
    const seedersDir = join(__dirname, "../seeders");
    const files = await readdir(seedersDir);
    const sqlFiles = files.filter((f) => f.endsWith(".sql"));

    // Get executed seeders
    const { rows: executedSeeders } = await pool.query(
      "SELECT name FROM seeders"
    );
    const executedFiles = executedSeeders.map((row) => row.name);

    // Execute pending seeders
    for (const file of sqlFiles) {
      if (!executedFiles.includes(file)) {
        console.log(`Executing seeder: ${file}`);
        const seederPath = join(seedersDir, file);
        const sql = await readFile(seederPath, "utf8");

        await pool.query("BEGIN");
        try {
          await pool.query(sql);
          await pool.query("INSERT INTO seeders (name) VALUES ($1)", [file]);
          await pool.query("COMMIT");
          console.log(`Seeder ${file} completed successfully`);
        } catch (error) {
          await pool.query("ROLLBACK");
          console.error(`Error executing seeder ${file}:`, error);
          throw error;
        }
      }
    }
  } catch (error) {
    console.error("Seeding failed:", error);
    throw error;
  } finally {
    await db.closePool();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
