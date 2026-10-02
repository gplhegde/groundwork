export interface Chunk {
  url: string;
  text: string;
}

export async function* streamChat(
  websiteId: string,
  question: string
): AsyncGenerator<
  | { token: string }
  | { chunks: Chunk[] }
  | { done: true; sources: string[] }
  | { error: string }
> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ websiteId, question }),
  });

  if (!res.body) throw new Error("No response body");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? ""; // keep any incomplete trailing chunk for next read

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        yield JSON.parse(line.slice("data: ".length));
      }
    }
  }
}
