import {
  IndexJobPayloadSchema,
  ScrapeWebsiteJobSchema,
} from "@groundwork/shared";
import { Worker } from "bullmq";
import { logger } from "./lib/logger";
import { indexPage } from "./processors/indexPage";
import { scrapeWebsite } from "./processors/scrapeWebsite";
import { indexQueue, scrapeQueue } from "./queues";

const connection = {
  url: process.env.REDIS_URL || "redis://localhost:6379",
};

const scrapeWorker = new Worker(
  scrapeQueue.name,
  async (job) => {
    console.log(`Received job ${job.name}`);
    const payload = ScrapeWebsiteJobSchema.parse(job.data);
    await scrapeWebsite(payload);
  },
  {
    connection,
    concurrency: 2,
  }
);

const indexWorker = new Worker(
  indexQueue.name,
  async (job) => {
    const payload = IndexJobPayloadSchema.parse(job.data);
    await indexPage(payload);
  },
  {
    connection,
    concurrency: 5,
  }
);

for (const [name, worker] of [
  ["scrape-website", scrapeWorker],
  ["index-page", indexWorker],
] as const) {
  worker.on("completed", (job) =>
    logger.info({ jobId: job.id }, `${name} completed`)
  );
  worker.on("failed", (job, err) =>
    logger.error({ jobId: job?.id, err }, `${name} failed`)
  );
}

console.log(
  `Worker is listening to queues: ${[scrapeQueue.name, indexQueue.name].join(", ")}`
);

async function shutdown() {
  logger.info("Shutting down the workers...");
  await Promise.all([scrapeWorker.close(), indexWorker.close()]);
  process.exit(0);
}

// gracefull shutdown of workers - allowing them to finish in-flight tasks.
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
