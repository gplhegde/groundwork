import {
  COLLECTION,
  ensureCollection,
  getEmbeddingProvider,
  qdrant,
} from "@groundwork/core";
import type { VectorPayload } from "@groundwork/shared";
import { randomUUID } from "bullmq";

async function main() {
  const embeddingProvider = getEmbeddingProvider();

  await ensureCollection(embeddingProvider.dimensions);

  const websiteId = randomUUID();
  const texts = [
    "The Eiffel Tower is located in Paris, France.",
    "Bun is a fast JavaScript runtime built on JavaScriptCore.",
    "Qdrant is a vector database written in Rust.",
  ];

  const vectors = await embeddingProvider.embed(texts);
  const points = texts.map((text, i) => ({
    id: randomUUID(),
    vector: vectors[i] as number[],
    payload: {
      websiteId,
      pageId: randomUUID(),
      chunkId: randomUUID(),
      url: `https://example.com/pages/${i}`,
      chunkIndex: i,
    } satisfies VectorPayload,
  }));

  await qdrant.upsert(COLLECTION, { wait: true, points });
  console.log("Added vectors to the index...");

  const question = "What database stores vectors?";
  const [questionVector] = await embeddingProvider.embed([question]);
  const searchResult = await qdrant.query(COLLECTION, {
    query: questionVector,
    limit: 2,
    with_payload: true,
  });

  console.log("\nSearch results (best match first):");
  for (const result of searchResult.points) {
    console.log(
      `   score: ${result.score.toFixed(3)}, url=${(result.payload as unknown as VectorPayload).url} `
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
