import { inArray, type InferInsertModel } from "drizzle-orm";
import { db } from "../client";
import { chunks } from "../schema";

type NewChunk = InferInsertModel<typeof chunks>;

export async function insertChunks(data: NewChunk[]) {
  if (data.length === 0) return;

  await db.insert(chunks).values(data);
}

export async function getChunksByIds(ids: string[]) {
  if (ids.length === 0) return [];

  return db.query.chunks.findMany({
    where: inArray(chunks.id, ids),
  });
}
