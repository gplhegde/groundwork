"use client";

import { useState, SubmitEvent } from "react";

export function AddWebsiteForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [url, setUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/websites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    setSubmitting(false);

    if (!res.ok) {
      setError("Couldn't submit that URL — check it's a valid, complete URL.");
      return;
    }

    setUrl("");
    onSubmitted();
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="url"
          required
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add website"}
        </button>
      </form>
      {error && (
        <p className="border-l-2 border-red-500 pl-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
