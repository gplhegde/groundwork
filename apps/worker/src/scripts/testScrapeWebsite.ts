import { createWebsite } from "@groundwork/db";
import { randomUUID } from "bullmq";
import { scrapeQueue } from "../queues";

async function main() {
  const websiteId = randomUUID();

  const rootUrl = process.argv[2] ?? "https://gplhegde.com";

  await createWebsite({ id: websiteId, rootUrl, status: "pending" });

  await scrapeQueue.add("scrape-website", { websiteId, rootUrl });

  console.log(`Queued the scraping job for ${rootUrl}`);
  process.exit(0);
}

main();
