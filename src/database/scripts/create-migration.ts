import { writeFile, mkdir } from "fs/promises";
import { DB_PATHS, createTemplate, generateTimestamp } from "../utils";

async function createMigration() {
  const name = process.argv[2];

  if (!name) {
    console.error("Please provide a migration name");
    process.exit(1);
  }

  const fileName = `${generateTimestamp()}_${name}.sql`;
  const filePath = `${DB_PATHS.MIGRATIONS_DIR}/${fileName}`;

  try {
    await mkdir(DB_PATHS.MIGRATIONS_DIR, { recursive: true });
    await writeFile(filePath, createTemplate("migration", name));
    console.log(`Created migration file: ${fileName}`);
  } catch (error) {
    console.error("Error creating migration file:", error);
    process.exit(1);
  }
}

createMigration().catch(console.error);
