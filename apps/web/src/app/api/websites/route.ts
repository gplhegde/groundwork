import { scrapeQueue } from "@/lib/queue";
import { createWebsite, listWebsites } from "@groundwork/db";
import { randomUUID } from "bullmq";
import { NextResponse } from "next/server";
import z from "zod";

const SubmitWebsiteSchema = z.object({
  url: z.url(),
});

export async function POST(req: Request) {
  const body = await req.json();

  const parsed = SubmitWebsiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: z.treeifyError(parsed.error),
      },
      { status: 400 }
    );
  }

  const websiteId = randomUUID();
  const { url: rootUrl } = parsed.data;

  await createWebsite({ id: websiteId, rootUrl });
  await scrapeQueue.add("scrape-website", { websiteId, rootUrl });

  return NextResponse.json({ websiteId, status: "pending" }, { status: 201 });
}

export async function GET() {
  const websites = await listWebsites();
  return NextResponse.json(websites);
}
