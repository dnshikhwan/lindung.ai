import { Suspense } from "react";
import { Chat } from "@/components/app/chat";
import { Guard } from "@/components/app/guard";

function ChatFallback() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <p className="text-sm text-muted-foreground">Loading chat…</p>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Guard permission="chat">
      <Suspense fallback={<ChatFallback />}>
        <Chat />
      </Suspense>
    </Guard>
  );
}
