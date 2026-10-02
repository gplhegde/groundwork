"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Website {
  id: string;
  rootUrl: string;
  status: "pending" | "scraping" | "completed" | "failed";
  createdAt: string;
}

const STATUS_BADGE: Record<
  Website["status"],
  { label: string; className: string; spin?: boolean }
> = {
  pending: {
    label: "Pending",
    className: "bg-gray-100 text-gray-600",
    spin: true,
  },
  scraping: {
    label: "Scraping",
    className: "bg-blue-50 text-blue-700",
    spin: true,
  },
  completed: { label: "Ready", className: "bg-green-50 text-green-700" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700" },
};

export function WebsiteList({ refreshKey }: { refreshKey: number }) {
  const [sites, setSites] = useState<Website[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const res = await fetch("/api/websites");
      const data = await res.json();
      if (active) setSites(data);
    };

    load();
    // poll every 3s so in-progress statuses update without a manual refresh —
    // fine for a learning project; a real app might use SSE or websockets here too
    const interval = setInterval(load, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [refreshKey]);

  if (sites.length === 0) {
    return (
      <p className="text-sm text-gray-400">No websites yet — add one above.</p>
    );
  }

  return (
    <ul className="space-y-2">
      {sites.map((site) => {
        const badge = STATUS_BADGE[site.status];
        return (
          <li
            key={site.id}
            className="flex items-center justify-between rounded-lg border px-4 py-3 shadow-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{site.rootUrl}</p>
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${badge.className}`}
              >
                {badge.spin && (
                  <span className="inline-block h-2 w-2 animate-spin rounded-full border border-current border-t-transparent" />
                )}
                {badge.label}
              </span>
            </div>
            {site.status === "completed" && (
              <Link
                href={`/websites/${site.id}`}
                className="ml-4 rounded-md bg-black px-3 py-1.5 text-xs text-white"
              >
                Chat →
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
