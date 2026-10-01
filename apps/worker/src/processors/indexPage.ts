import {
  COLLECTION,
  ensureCollection,
  getEmbeddingProvider,
  qdrant,
} from "@groundwork/core";
import {
  allPagesSettled,
  getPageById,
  insertChunks,
  updatePageStatus,
  updateWebsiteStatus,
} from "@groundwork/db";
import type { IndexJobPayload, VectorPayload } from "@groundwork/shared";
import { randomUUID } from "bullmq";
import { recursiveChunk } from "../chunking/recursiveChunk";
import { logger } from "../lib/logger";

export async function indexPage(payload: IndexJobPayload) {
  const { pageId } = payload;
  const log = logger.child({ pageId });

  const page = await getPageById(pageId);
  if (!page || !page.rawText) {
    throw new Error(`Page with ID ${pageId} not found or has no scraped text`);
  }

  const embedder = getEmbeddingProvider();
  await ensureCollection(embedder.dimensions);

  const textChunks = recursiveChunk(page.rawText);

  log.info({ chunkCount: textChunks.length }, "Chunked page");

  if (textChunks.length === 0) {
    updatePageStatus(pageId, "scraped");
    return;
  }

  const vectors = await embedder.embed(textChunks);
  const chunkRows = textChunks.map((text, idx) => ({
    id: randomUUID(),
    pageId,
    chunkIndex: idx,
    text,
    vectorId: randomUUID(),
  }));

  await qdrant.upsert(COLLECTION, {
    wait: true,
    points: chunkRows.map((chunk, i) => ({
      id: chunk.vectorId,
      vector: vectors[i] as number[],
      payload: {
        websiteId: page.websiteId,
        pageId,
        chunkId: chunk.id,
        url: page.url,
        chunkIndex: i,
      } satisfies VectorPayload,
    })),
  });

  await insertChunks(chunkRows);

  log.info("Page indexed");

  await checkWebsiteCompletion(page.websiteId);
}

async function checkWebsiteCompletion(websiteId: string) {
  if (await allPagesSettled(websiteId)) {
    await updateWebsiteStatus(websiteId, "completed");
  }
}
