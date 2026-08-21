import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const websites = sqliteTable("websites", {
  id: text("id").primaryKey(),
  rootUrl: text("root_url").notNull(),
  status: text("status", {
    enum: ["pending", "scraping", "completed", "failed"],
  })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`((unixepoch()))`),
});

export const pages = sqliteTable("pages", {
  id: text("id").primaryKey(),
  websiteId: text("website_id")
    .notNull()
    .references(() => websites.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  status: text("status", {
    enum: ["pending", "scraping", "scraped", "failed"],
  })
    .notNull()
    .default("pending"),
  title: text("title"),
  raw_text: text("raw_text"),
  scrapedAt: integer("scraped_at", { mode: "timestamp" }),
});

export const chunks = sqliteTable("chunks", {
  id: text("id").primaryKey(),
  pageId: text("page_id")
    .notNull()
    .references(() => pages.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  text: text("text").notNull(),
  vectorId: text("vector_id").notNull(),
});
