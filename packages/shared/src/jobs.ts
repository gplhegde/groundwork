import { z } from "zod";

export const IndexJobPayloadSchema = z.object({
  folderPath: z.string().min(1),
  jobId: z.string().min(1),
});

export type IndexJobPayload = z.infer<typeof IndexJobPayloadSchema>;

export const JobStatusSchema = z.enum([
  "queued",
  "processing",
  "completed",
  "failed",
]);

export type JobStatus = z.infer<typeof JobStatusSchema>;
