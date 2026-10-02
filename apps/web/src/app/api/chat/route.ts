import {
  getChatProvider,
  getEmbeddingProvider,
  retrieveContext,
} from "@groundwork/core";
import { getChunksByIds } from "@groundwork/db";
import { z } from "zod";

const ChatRequestSchema = z.object({
  websiteId: z.string().uuid(),
  question: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = ChatRequestSchema.safeParse(body);

  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), {
      status: 400,
    });
  }

  const { websiteId, question } = parsed.data;
  const embeddingProvider = getEmbeddingProvider();

  const matches = await retrieveContext(
    question,
    websiteId,
    embeddingProvider,
    5
  );

  if (matches.length === 0) {
    return sseFromString(
      "I don't have any indexed content for this website yet, so I can't answer that."
    );
  }

  const chunkIds = matches.map((m) => m.payload.chunkId);
  const chunkRows = await getChunksByIds(chunkIds);

  // preserve Qdrant's relevance order, since findMany doesn't guarantee it
  const orderedChunks = chunkIds
    .map((id) => chunkRows.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const contextBlock = matches
    .map((m, i) => {
      const text = orderedChunks[i]?.text ?? "";
      return `[Source: ${m.payload.url}]\n${text}`;
    })
    .join("\n\n---\n\n");

  const systemPrompt = `You answer questions using ONLY the context below, which was retrieved from a website. Always cite the source URL for any claim you make, in the form (source: <url>). If the answer isn't contained in the context, say you don't know rather than guessing.

Context:
${contextBlock}`;

  const chatProvider = getChatProvider();

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        // send retrieved chunks up-front so the context panel populates before the answer streams
        const chunks = matches
          .map((m, i) => ({
            url: m.payload.url,
            text: orderedChunks[i]?.text ?? "",
          }))
          .filter((c) => c.text);
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ chunks })}\n\n`)
        );

        for await (const token of chatProvider.streamChat(
          systemPrompt,
          question
        )) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
          );
        }
        // send the sources separately, once, at the end — the client renders these as citation badges
        const sources = [...new Set(matches.map((m) => m.payload.url))];
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ done: true, sources })}\n\n`)
        );
      } catch (err) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ error: "Generation failed" })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function sseFromString(message: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ token: message })}\n\n`)
      );
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ done: true, sources: [] })}\n\n`
        )
      );
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream" },
  });
}
