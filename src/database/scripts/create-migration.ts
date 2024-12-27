import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

async function createMigration() {
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);
  const name = process.argv[2];

  if (!name) {
    console.error("Please provide a migration name");
    process.exit(1);
  }

  const migrationsDir = join(__dirname, "../migrations");
  const fileName = `${timestamp}_${name}.sql`;
  const filePath = join(migrationsDir, fileName);

  const template = `-- Migration: ${name}
-- Created at: ${new Date().toISOString()}

-- Write your SQL migration here
BEGIN;

-- Add your SQL statements here

COMMIT;
`;

  try {
    // Create migrations directory if it doesn't exist
    await mkdir(migrationsDir, { recursive: true });

    await writeFile(filePath, template);
    console.log(`Created migration file: ${fileName}`);
  } catch (error) {
    console.error("Error creating migration file:", error);
    process.exit(1);
  }
}

createMigration().catch(console.error);
