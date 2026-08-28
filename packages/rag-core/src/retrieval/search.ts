import type { VectorPayload } from "@groundwork/shared";
import type { EmbeddingProvider } from "../providers/embeddings/types";
import { COLLECTION, qdrant } from "./qdrant";

export interface RetrievedMatch {
  score: number;
  payload: VectorPayload;
}

export async function retrieveContext(
  question: string,
  websiteId: string,
  embedddingProvider: EmbeddingProvider,
  limit: number = 5
): Promise<RetrievedMatch[]> {
  console.debug(`Retrieving relevant context for ${question.slice(20)}`);
  const [questionVector] = await embedddingProvider.embed([question]);

  const results = await qdrant.query(COLLECTION, {
    query: questionVector,
    filter: {
      must: [
        {
          key: "websiteId",
          match: {
            value: websiteId,
          },
        },
      ],
    },
    with_payload: true,
    limit,
  });

  return results.points.map((point) => ({
    score: point.score,
    payload: point.payload as unknown as VectorPayload,
  }));
}
