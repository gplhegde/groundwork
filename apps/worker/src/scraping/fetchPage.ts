interface FetchResult {
  html: string;
  status: number;
}

interface FetchOptions {
  retries?: number;
  timeoutMs?: number;
}

export async function fetchPage(
  url: string,
  { retries = 2, timeoutMs = 10_000 }: FetchOptions = {}
): Promise<FetchResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent": "GroundBot",
        },
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(
          `Got error when fetching url: ${url} : ${response.status}`
        );
      }
      return {
        html: await response.text(),
        status: response.status,
      };
    } catch (e) {
      lastError = e;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
      }
    }
  }
  throw lastError;
}
