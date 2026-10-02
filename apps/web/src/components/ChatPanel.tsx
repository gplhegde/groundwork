"use client";

import { useRef, useState, useEffect, SubmitEvent } from "react";
import Link from "next/link";
import { streamChat, type Chunk } from "@/lib/sse";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface SiteInfo {
  id: string;
  rootUrl: string;
}

export function ChatPanel({ websiteId }: { websiteId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [expandedChunks, setExpandedChunks] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [siteInfo, setSiteInfo] = useState<SiteInfo | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/websites")
      .then((r) => r.json())
      .then((list: SiteInfo[]) => {
        const found = list.find((w) => w.id === websiteId);
        if (found) setSiteInfo(found);
      })
      .catch(() => {});
  }, [websiteId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleAsk(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const question = input.trim();
    setInput("");
    setLoading(true);
    setChunks([]);
    setExpandedChunks(new Set());

    setMessages((prev) => [
      ...prev,
      { role: "user", content: question },
      { role: "assistant", content: "" },
    ]);

    try {
      for await (const event of streamChat(websiteId, question)) {
        if ("token" in event) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = {
              ...last,
              content: last.content + event.token,
            };
            return updated;
          });
        } else if ("chunks" in event) {
          setChunks(event.chunks);
        } else if ("done" in event) {
          // sources are already shown via chunks; done signals end of stream
        } else if ("error" in event) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = {
              ...last,
              content: last.content + `\n\n[Error: ${event.error}]`,
            };
            return updated;
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }

  let hostname = "";
  if (siteInfo) {
    try {
      hostname = new URL(siteInfo.rootUrl).hostname;
    } catch {
      hostname = siteInfo.rootUrl;
    }
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* ── Chat column ── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex shrink-0 items-center gap-3 border-b px-5 py-3">
          <Link
            href="/"
            className="shrink-0 text-sm text-gray-400 transition-colors hover:text-gray-700"
          >
            ←
          </Link>
          <div className="h-px w-px shrink-0 self-stretch bg-gray-200" />
          {siteInfo ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight">
                {hostname}
              </p>
              <p className="truncate text-xs text-gray-400">
                {siteInfo.rootUrl}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="h-3.5 w-36 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-52 animate-pulse rounded bg-gray-100" />
            </div>
          )}
        </header>

        {/* Messages — min-h-0 is required so this area can shrink in a flex column */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center px-6 text-center">
              <div>
                <p className="text-base font-semibold">
                  {hostname ? `Ask about ${hostname}` : "Ask anything"}
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Your conversation will appear here
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-8 px-6 py-8">
              {messages.map((msg, i) =>
                msg.role === "user" ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-sm rounded-2xl bg-black px-4 py-2.5 text-sm text-white">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div
                    key={i}
                    className="text-sm leading-relaxed text-gray-800"
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {loading && i === messages.length - 1 && (
                      <span className="animate-pulse text-gray-400">▋</span>
                    )}
                  </div>
                )
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="shrink-0 border-t bg-white px-5 py-4">
          <form onSubmit={handleAsk} className="mx-auto flex max-w-2xl gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something about this site…"
              disabled={loading}
              className="flex-1 rounded-xl border bg-gray-50 px-4 py-2.5 text-sm transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-black px-5 py-2.5 text-sm text-white transition-opacity disabled:opacity-40"
            >
              {loading ? "…" : "Send"}
            </button>
          </form>
        </div>
      </div>

      {/* ── Context panel ── */}
      <aside className="flex w-72 shrink-0 flex-col overflow-hidden border-l bg-gray-50">
        <div className="shrink-0 border-b px-5 py-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Context
          </h2>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {chunks.length > 0 ? (
            <div className="space-y-2">
              {chunks.map((chunk, i) => {
                let pathname = chunk.url;
                try {
                  pathname = new URL(chunk.url).pathname || "/";
                } catch {}
                const expanded = expandedChunks.has(i);
                return (
                  <div key={i} className="rounded-lg border bg-white text-xs">
                    <a
                      href={chunk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block border-b px-3 py-2 font-medium text-gray-700 transition-colors hover:text-black"
                    >
                      {pathname}
                    </a>
                    <div className="px-3 py-2">
                      <p
                        className={`whitespace-pre-wrap leading-relaxed text-gray-500 ${
                          expanded ? "" : "line-clamp-3"
                        }`}
                      >
                        {chunk.text}
                      </p>
                      <button
                        onClick={() =>
                          setExpandedChunks((prev) => {
                            const next = new Set(prev);
                            expanded ? next.delete(i) : next.add(i);
                            return next;
                          })
                        }
                        className="mt-1.5 text-gray-400 hover:text-gray-700"
                      >
                        {expanded ? "Show less ↑" : "Show more ↓"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-gray-400">
              {loading
                ? "Retrieving context…"
                : "Retrieved chunks will appear here when you ask a question."}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
