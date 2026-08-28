import { QdrantClient } from "@qdrant/js-client-rest";

export const qdrant = new QdrantClient({
  url: process.env.QDRANT_URL || "http://localhost:6333",
});

export const COLLECTION = "groundwork_docs";

export async function ensureCollection(dimensions: number) {
  const { collections } = await qdrant.getCollections();

  const exists = collections.some((c) => c.name === COLLECTION);
  if (!exists) {
    await qdrant.createCollection(COLLECTION, {
      vectors: {
        size: dimensions,
        distance: "Cosine",
      },
    });
    console.log(
      `Created collection ${COLLECTION} with dimensions ${dimensions}`
    );
  } else {
    console.log(`Collection ${COLLECTION} already exists`);
  }
}
