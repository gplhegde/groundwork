import { Queue } from "bullmq";

const connection = {
  url: process.env.REDIS_URL || "redis://localhost:6379",
};

export const scrapeQueue = new Queue("scrape-website", { connection });

export const indexQueue = new Queue("index-page", { connection });
