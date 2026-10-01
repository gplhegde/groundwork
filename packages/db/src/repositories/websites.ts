import { desc, eq, type InferInsertModel } from "drizzle-orm";
import { db } from "../client";
import { websites } from "../schema";

type NewWebsite = InferInsertModel<typeof websites>;
type WebsiteStatus = "pending" | "scraping" | "completed" | "failed";

export async function createWebsite(data: NewWebsite) {
  await db.insert(websites).values(data);
}

export async function updateWebsiteStatus(id: string, status: WebsiteStatus) {
  await db.update(websites).set({ status }).where(eq(websites.id, id));
}

export async function getWebsiteById(id: string) {
  return await db.query.websites.findFirst({
    where: eq(websites.id, id),
  });
}

export async function listWebsites() {
  return await db.query.websites.findMany({
    orderBy: desc(websites.createdAt),
  });
}
