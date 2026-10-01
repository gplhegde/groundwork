import { Ollama } from "ollama";
import type { EmbeddingProvider } from "./types";

export class OllamaEmbeddings implements EmbeddingProvider {
  readonly name = "ollama";
  readonly dimensions = 768;
  private client: Ollama;

  constructor(private model: string = "nomic-embed-text") {
    this.client = new Ollama({
      host: process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434",
    });
  }

  async embed(texts: string[]): Promise<number[][]> {
    // NOTE: Use batching here for production.
    const results = await Promise.all(
      texts.map((prompt) =>
        this.client.embeddings({ model: this.model, prompt: prompt })
      )
    );
    return results.map((result) => result.embedding);
  }
}
