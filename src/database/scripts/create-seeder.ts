import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

async function createSeeder() {
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);
  const name = process.argv[2];

  if (!name) {
    console.error("Please provide a seeder name");
    process.exit(1);
  }

  const seedersDir = join(__dirname, "../seeders");
  const fileName = `${timestamp}_${name}.sql`;
  const filePath = join(seedersDir, fileName);

  const template = `-- Seeder: ${name}
-- Created at: ${new Date().toISOString()}

-- Write your SQL seed data here
BEGIN;

-- Add your SQL statements here

COMMIT;
`;

  try {
    // Create seeders directory if it doesn't exist
    await mkdir(seedersDir, { recursive: true });

    await writeFile(filePath, template);
    console.log(`Created seeder file: ${fileName}`);
  } catch (error) {
    console.error("Error creating seeder file:", error);
    process.exit(1);
  }
}

createSeeder().catch(console.error);
