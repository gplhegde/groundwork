export interface ChatProvider {
  readonly name: string;

  // keeping the interface simple for now. No messages, parts and all that.
  streamChat(systemPrompt: string, userMessage: string): AsyncGenerator<string>;
}
