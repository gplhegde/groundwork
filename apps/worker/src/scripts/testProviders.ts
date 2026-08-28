import { getChatProvider, getEmbeddingProvider } from "@groundwork/core";

async function main() {
  // Test embedding provider

  const embeddingProvider = getEmbeddingProvider();
  console.log(`Using embedding provider: ${embeddingProvider.name}`);
  const texts = ["Hello, world!", "The sky is blue.", "TypeScript is awesome!"];
  console.log(`Generating embeddings using ${embeddingProvider.name} `);
  const embeddings = await embeddingProvider.embed(texts);
  console.log("Embeddings generated:");

  // Test chat provider
  const chat = getChatProvider();
  console.log(`Using chat provider: ${chat.name}`);
  const systemPrompt = "You are a developer";
  const userMessage = "Write a TypeScript function that adds two numbers.";
  console.log(`Streaming chat response using ${chat.name} `);

  for await (const chunk of chat.streamChat(systemPrompt, userMessage)) {
    process.stdout.write(chunk);
  }
  console.log("\nChat streaming completed.");
}

main().catch((error) => {
  console.error("Error in testProviders script:", error);
  process.exit(1);
});
