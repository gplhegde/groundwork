import { z } from "zod";

export const ScrapeWebsiteJobSchema = z.object({
  websiteId: z.uuidv4(),
  rootUrl: z.url(),
});

export type ScrapeWebsiteJob = z.infer<typeof ScrapeWebsiteJobSchema>;

export const IndexJobPayloadSchema = z.object({
  pageId: z.uuidv4(),
});

export type IndexJobPayload = z.infer<typeof IndexJobPayloadSchema>;

export const JobStatusSchema = z.enum([
  "queued",
  "processing",
  "completed",
  "failed",
]);

export type JobStatus = z.infer<typeof JobStatusSchema>;
