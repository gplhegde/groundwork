"use client";

import { useState } from "react";
import { AddWebsiteForm } from "@/components/AddWebsiteForm";
import { WebsiteList } from "@/components/WebsiteList";

export default function HomePage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="px-8 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Groundwork</h1>
          <p className="mt-1 text-sm text-gray-500">
            Chat with any website you add
          </p>
        </div>
        <AddWebsiteForm onSubmitted={() => setRefreshKey((k) => k + 1)} />
        <div className="mt-10">
          <WebsiteList refreshKey={refreshKey} />
        </div>
      </div>
    </main>
  );
}
