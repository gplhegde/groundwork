import { OllamaEmbeddings } from "./ollamaEmbeddings";
import type { EmbeddingProvider } from "./types";

export function getEmbeddingProvider(): EmbeddingProvider {
  const provider = process.env.EMBEDDING_PROVIDER || "ollama";
  switch (provider) {
    case "ollama":
      return new OllamaEmbeddings();
    default:
      throw new Error(`Unsupported embedding provider: ${provider}`);
  }
}
