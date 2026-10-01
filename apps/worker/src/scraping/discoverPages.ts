import pLimit from "p-limit";
import { extractText, type ExtractedPage } from "./extractText";
import { fetchPage } from "./fetchPage";
import { findSitemapUrl, parseSitemap } from "./sitemap";

export interface DiscoverOptions {
  maxPages?: number;
  concurrency?: number;
}

export interface DiscoveredPage extends ExtractedPage {
  url: string;
}

export async function* discoverPages(
  rootUrl: string,
  { maxPages = 100, concurrency = 5 }: DiscoverOptions = {}
): AsyncGenerator<DiscoveredPage> {
  const sitemapUrl = await findSitemapUrl(rootUrl);

  const pageUrls = await parseSitemap(sitemapUrl, maxPages);

  if (pageUrls.length === 0) {
    throw new Error(
      `No pages found on ${rootUrl}. This website does not expose sitemap!`
    );
  }

  const limit = pLimit(concurrency);
  const batchSize = concurrency;

  for (let i = 0; i < pageUrls.length; i += batchSize) {
    const batch = pageUrls.slice(i, i + batchSize);

    const results = await Promise.allSettled(
      batch.map((url) =>
        limit(async () => {
          const { html } = await fetchPage(url);
          const page = await extractText(html, url);
          return {
            url,
            ...page,
          };
        })
      )
    );
    for (const result of results) {
      if (result.status === "fulfilled") {
        yield result.value;
      }
    }
  }
}
