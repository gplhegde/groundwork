import { createPage, updateWebsiteStatus } from "@groundwork/db";
import type { ScrapeWebsiteJob } from "@groundwork/shared";
import { randomUUID } from "bullmq";
import { logger } from "../lib/logger";
import { indexQueue } from "../queues";
import { discoverPages } from "../scraping/discoverPages";

export async function scrapeWebsite(payload: ScrapeWebsiteJob) {
  const { websiteId, rootUrl } = payload;

  const log = logger.child({ websiteId });

  await updateWebsiteStatus(websiteId, "scraping");

  let pageCount = 0;

  try {
    for await (const page of discoverPages(rootUrl, { maxPages: 30 })) {
      const pageId = randomUUID();

      await createPage({
        websiteId,
        id: pageId,
        status: "scraped",
        title: page.title,
        rawText: page.text,
        url: page.url,
        scrapedAt: new Date(),
      });
      pageCount++;
      log.info(
        { url: page.url, pageCount },
        "Scraped page. Queuing for indexing..."
      );

      await indexQueue.add("index-page", { pageId });
    }
    if (pageCount === 0) {
      log.warn("Sitemap discovery found zero pages!");
      await updateWebsiteStatus(websiteId, "failed");
    }
  } catch (err) {
    log.error({ err }, `Scrape failed for ${websiteId}`);
    await updateWebsiteStatus(websiteId, "failed");
    // let bullmq record this failed job too
    throw err;
  }
}
