import { config } from "dotenv";
import { Pool } from "pg";

config({ path: ".env" });

const { DB_NAME, DB_USERNAME, DB_PASSWORD, DB_HOST, DB_PORT }: any =
  process.env;

async function main() {
  // Create a PostgreSQL connection pool
  const pool = new Pool({
    user: DB_USERNAME,
    host: DB_HOST,
    database: DB_NAME,
    password: DB_PASSWORD,
    port: DB_PORT,
  });

  // Test the connection
  try {
    const client = await pool.connect();
    console.log("Database connection has been established successfully.");

    // Example query - SELECT * FROM your_table
    const res = await client.query("SELECT * FROM your_table");
    console.log("Query results:", res.rows);

    // Release the client back to the pool
    client.release();
  } catch (err) {
    console.error("Unable to connect to the database:", err);
  }

  // Close the pool after queries are done
  await pool.end();
}

main();
