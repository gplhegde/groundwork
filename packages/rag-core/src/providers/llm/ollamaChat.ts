import ollama from "ollama";
import type { ChatProvider } from "./types";

export class OllamaChat implements ChatProvider {
  readonly name = "ollama";

  constructor(private model: string = "llama3.1") {}

  async *streamChat(
    systemPrompt: string,
    userMessage: string
  ): AsyncGenerator<string> {
    const stream = await ollama.chat({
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
