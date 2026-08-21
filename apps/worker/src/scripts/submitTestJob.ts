import { IndexJobPayloadSchema } from "@groundwork/shared";
import { Queue, randomUUID } from "bullmq";

const connection = {
  url: process.env.REDIS_URL || "redis://localhost:6379",
};

const queue = new Queue("indexing", { connection });

async function main() {
  const payload = IndexJobPayloadSchema.parse({
    folderPath: "./docs",
    jobId: randomUUID(),
  });
  const job = await queue.add("index-folder", payload);
  console.log(`Enqueued job ${job.id} with payload: ${payload}`);
  await queue.close();
}

main();
