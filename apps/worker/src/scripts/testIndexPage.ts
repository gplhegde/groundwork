import { createPage, createWebsite, getPageById } from "@groundwork/db";
import { randomUUID } from "bullmq";
import { indexPage } from "../processors/indexPage";

async function main() {
  const websiteId = randomUUID();
  const pageId = randomUUID();

  await createWebsite({
    id: websiteId,
    rootUrl: "https://example.com",
    status: "scraping",
  });

  await createPage({
    id: pageId,
    websiteId,
    url: "https://example.com/about",
    status: "scraped",
    title: "About",
    rawText:
      "Groundwork is a learning project.\n\nIt scrapes websites and answers questions about them using retrieval-augmented generation.\n\nThe vector store is Qdrant, and embeddings come from a local Ollama model.",
    scrapedAt: new Date(),
  });

  await indexPage({ pageId });

  const page = await getPageById(pageId);
  console.log(`Indexing status: ${page?.status}`);
}

main();
