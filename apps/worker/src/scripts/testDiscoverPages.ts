import { discoverPages } from "../scraping/discoverPages";

async function main() {
  if (process.argv.length < 3) {
    console.error("Provide the website url to discover!");
    process.exit(-1);
  }

  const websiteUrl = process.argv[2] as string;
  console.log(`Discovering pages in ${websiteUrl}`);
  let count = 0;
  for await (const page of discoverPages(websiteUrl, { maxPages: 5 })) {
    count++;
    console.log(`[${count}]: ${page.url}`);
    console.log(`\ttitle: ${page.title}`);
    console.log(`\tsize: ${page.text.length} chars`);
  }
}

main();
