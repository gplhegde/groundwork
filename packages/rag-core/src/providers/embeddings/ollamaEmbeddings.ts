import ollama from "ollama";
import type { EmbeddingProvider } from "./types";

export class OllamaEmbeddings implements EmbeddingProvider {
  readonly name = "ollama";
  readonly dimensions = 768;

  constructor(private model: string = "nomic-embed-text") {}

  async embed(texts: string[]): Promise<number[][]> {
    // NOTE: Use batching here for production.
    const results = await Promise.all(
      texts.map((prompt) =>
        ollama.embeddings({ model: this.model, prompt: prompt })
      )
    );
    return results.map((result) => result.embedding);
  }
}
