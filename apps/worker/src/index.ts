import { IndexJobPayloadSchema } from "@groundwork/shared";
import { Worker } from "bullmq";

const connection = {
  url: process.env.REDIS_URL || "redis://localhost:6379",
};
const queueName = "indexing";

const worker = new Worker(
  queueName,
  async (job) => {
    const payload = IndexJobPayloadSchema.parse(job.data);
    console.log(`Processing job ${job.id} with data:`, payload);
    // Simulate some work
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { result: `Processed job ${job.id}` };
  },
  { connection },
);

worker.on("completed", (job, returnvalue) => {
  console.log(`Job ${job.id} completed with result:`, returnvalue);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with error:`, err);
});

console.log(`Worker is listening to queue: ${queueName}`);
