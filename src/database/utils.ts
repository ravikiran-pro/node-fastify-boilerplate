import { join } from "path";

export const DB_PATHS = {
  MIGRATIONS_DIR: join(__dirname, "migrations"),
  SEEDERS_DIR: join(__dirname, "seeders"),
};

export const createTemplate = (
  type: "migration" | "seeder",
  name: string
) => `-- ${type}: ${name}
-- Created at: ${new Date().toISOString()}

-- Write your SQL ${type} here
BEGIN;

-- Add your SQL statements here

COMMIT;
`;

export const generateTimestamp = () =>
  new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);

export const validateName = (name: string) => {
  if (!/^[a-z0-9_]+$/i.test(name)) {
    throw new Error("Name must contain only letters, numbers and underscores");
  }
  return name;
};
