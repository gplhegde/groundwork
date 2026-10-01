import * as cheerio from "cheerio";

export interface ExtractedPage {
  title: string | null;
  text: string;
  links: string[];
}

const NOISE_SELECTORS = [
  "script",
  "style",
  "nav",
  "footer",
  "header",
  "noscript",
  "svg",
];

export async function extractText(
  html: string,
  baseUrl: string
): Promise<ExtractedPage> {
  const $ = cheerio.load(html);
  NOISE_SELECTORS.forEach((sel) => $(sel).remove());

  const title = $("title").first().text().trim() || null;
  const text = $("body")
    .text()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

  const links: string[] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) {
      return;
    }
    try {
      links.push(new URL(href, baseUrl).toString());
    } catch {
      // ignore malformed urls such as mailto
    }
  });

  return {
    title,
    text,
    links,
  };
}
