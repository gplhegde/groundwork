import { XMLParser } from "fast-xml-parser";
import { logger } from "../lib/logger";
import { fetchPage } from "./fetchPage";

interface UrlsetXml {
  urlset?: { url?: Array<{ loc: string }> | { loc: string } };
  sitemapindex?: { sitemap?: Array<{ loc: string }> | { loc: string } };
}

const parser = new XMLParser();

function toArray<T>(value: T | T[] | undefined): T[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

export async function findSitemapUrl(rootUrl: string): Promise<string> {
  const origin = new URL(rootUrl).origin;
  const robotsUrl = `${origin}/robots.txt`;

  try {
    const { html: robotsContent } = await fetchPage(robotsUrl, { retries: 0 });

    const match = robotsContent.match(/^sitemap:\s*(\S+)/im);
    if (match && match[1]) {
      return match[1];
    }
  } catch (error) {
    logger.error({ error }, "Failed to find sitemap url");
  }
  return `${origin}/sitemap.xml`;
}

export async function parseSitemap(
  sitemapUrl: string,
  maxUrls: number = 1000
): Promise<string[]> {
  const { html: sitemapContent } = await fetchPage(sitemapUrl, { retries: 1 });
  const parsed = parser.parse(sitemapContent) as UrlsetXml;

  if (parsed.sitemapindex) {
    const childSitemaps = toArray(parsed.sitemapindex.sitemap)
      .map((s) => s.loc)
      .filter((url) => url != sitemapUrl);

    const allUrls: string[] = [];

    for (const childUrl of childSitemaps) {
      if (allUrls.length > maxUrls) {
        break;
      }

      const { html: childSitemap } = await fetchPage(childUrl, { retries: 1 });
      const childParsed = parser.parse(childSitemap) as UrlsetXml;
      // child sitemaps are final urlsets without further recursion.
      const childUrls = toArray(childParsed.urlset?.url)
        .map((u) => u.loc)
        .slice(0, maxUrls - allUrls.length);

      allUrls.push(...childUrls);
    }
    return allUrls.slice(0, maxUrls);
  }
  if (parsed.urlset) {
    return toArray(parsed.urlset.url)
      .map((u) => u.loc)
      .slice(0, maxUrls);
  }
  return [];
}
