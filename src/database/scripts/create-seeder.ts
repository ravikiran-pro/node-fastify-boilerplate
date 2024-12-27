import { writeFile, mkdir } from "fs/promises";
import { DB_PATHS, createTemplate, generateTimestamp } from "../utils";

async function createSeeder() {
  const name = process.argv[2];

  if (!name) {
    console.error("Please provide a seeder name");
    process.exit(1);
  }

  const fileName = `${generateTimestamp()}_${name}.sql`;
  const filePath = `${DB_PATHS.SEEDERS_DIR}/${fileName}`;

  try {
    await mkdir(DB_PATHS.SEEDERS_DIR, { recursive: true });
    await writeFile(filePath, createTemplate("seeder", name));
    console.log(`Created seeder file: ${fileName}`);
  } catch (error) {
    console.error("Error creating seeder file:", error);
    process.exit(1);
  }
}

createSeeder().catch(console.error);
