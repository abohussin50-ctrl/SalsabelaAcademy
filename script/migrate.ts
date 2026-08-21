import path from "path";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to run database migrations.");
}

async function main() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
    max: 1,
  });

  try {
    await migrate(drizzle(pool), { migrationsFolder: path.resolve("migrations") });
    console.log("Database migrations are up to date.");
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  console.error("Database migration failed:", error);
  process.exit(1);
});
