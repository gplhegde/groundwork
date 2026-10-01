export interface ChunkOptions {
  maxChars?: number;
  overlapChars?: number;
}

export function recursiveChunk(
  text: string,
  { maxChars = 1000, overlapChars = 150 }: ChunkOptions = {}
): string[] {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  const chunks: string[] = [];
  let current: string = "";

  for (const para of paragraphs) {
    if (para.length > maxChars) {
      // paragraph is too big. split into sentences
      const sentences = para.split(/(?<=[.?!])\s+/);
      for (const sentence of sentences) {
        if ((current + " " + sentence).length > maxChars) {
          chunks.push(current.trim());
        } else {
          current += (current ? " " : "") + sentence;
        }
      }
      continue;
    }

    if ((current + "\n\n" + para).length > maxChars) {
      chunks.push(current.trim());

      const overlap = current.slice(-overlapChars);
      current = overlap + "\n\n" + para;
    } else {
      current += (current ? "\n\n" : "") + para;
    }
  }
  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}
