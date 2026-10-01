import { eq, type InferInsertModel } from "drizzle-orm";
import { db } from "../client";
import { pages } from "../schema";

type NewPage = InferInsertModel<typeof pages>;
type PageStatus = "pending" | "scraped" | "failed";

export async function createPage(data: NewPage) {
  await db.insert(pages).values(data);
}

export async function updatePageStatus(pageId: string, status: PageStatus) {
  await db.update(pages).set({ status }).where(eq(pages.id, pageId));
}

export async function getPageById(pageId: string) {
  return await db.query.pages.findFirst({
    where: eq(pages.id, pageId),
  });
}

export async function getPagesByWebsite(websiteId: string) {
  return await db.query.pages.findMany({
    where: eq(pages.websiteId, websiteId),
  });
}

export async function allPagesSettled(websiteId: string): Promise<boolean> {
  const sitePages = await getPagesByWebsite(websiteId);
  const settledStatus = ["failed", "scraped"];
  return sitePages.every((p) => settledStatus.includes(p.status));
}
