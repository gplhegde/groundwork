import { OllamaChat } from "./ollamaChat";
import type { ChatProvider } from "./types";

export function getChatProvider(): ChatProvider {
  const provider = process.env.CHAT_PROVIDER || "ollama";
  switch (provider) {
    case "ollama":
      return new OllamaChat(process.env.LLM_MODEL || "llama3.1");
    default:
      throw new Error(`Unsupported chat provider: ${provider}`);
  }
}
