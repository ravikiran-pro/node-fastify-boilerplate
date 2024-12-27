import { mkdir } from "fs/promises";
import { join } from "path";

async function setup() {
  const dirs = ["../migrations", "../seeders"];

  for (const dir of dirs) {
    try {
      await mkdir(join(__dirname, dir), { recursive: true });
      console.log(`Created directory: ${dir}`);
    } catch (error: any) {
      if (error.code !== "EEXIST") {
        console.error(`Error creating directory ${dir}:`, error);
      }
    }
  }
}

setup().catch(console.error);
