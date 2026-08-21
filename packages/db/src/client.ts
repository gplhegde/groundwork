import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "./schema";

const sqlite = new Database(process.env.DATABASE_URL || "./data/groundwork.db");

sqlite.run(`
  PRAGMA foreign_keys = ON;
`);

export const db = drizzle(sqlite, {
  schema,
  logger: true,
});
