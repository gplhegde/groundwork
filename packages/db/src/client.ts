import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { resolve } from "node:path";
import * as schema from "./schema";

const databasePath =
  process.env.DATABASE_URL || resolve(import.meta.dir, "../data/groundwork.db");
const sqlite = new Database(databasePath);

sqlite.run(`
  PRAGMA foreign_keys = ON;
`);

export const db = drizzle(sqlite, {
  schema,
  logger: true,
});
