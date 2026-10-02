import { Ollama } from "ollama";
import type { ChatProvider } from "./types";

export class OllamaChat implements ChatProvider {
  readonly name = "ollama";
  private client: Ollama;

  constructor(private model: string = "llama3.1") {
    this.client = new Ollama({
      host: process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434",
    });
  }

  async *streamChat(
    systemPrompt: string,
    userMessage: string
  ): AsyncGenerator<string> {
    const stream = await this.client.chat({
      model: this.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      stream: true,
    });
    for await (const chunk of stream) {
      if (chunk.message.content) {
        yield chunk.message.content;
      }
    }
  }
}
