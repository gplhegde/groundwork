import { ChatPanel } from "@/components/ChatPanel";

export default async function WebsiteChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="flex h-screen overflow-hidden">
      <ChatPanel websiteId={id} />
    </main>
  );
}
