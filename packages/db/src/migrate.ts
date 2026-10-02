import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";

console.log("Starting migrations...");
const sqlite = new Database(process.env.DATABASE_URL ?? "./data/groundwork.db");
const db = drizzle(sqlite);

migrate(db, { migrationsFolder: "./drizzle" });

console.log("Migrations applied.");
sqlite.close();
