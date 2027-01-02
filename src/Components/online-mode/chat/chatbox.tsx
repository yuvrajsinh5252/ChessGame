"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { MessageSquare, Send, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { Input } from "@/Components/ui/input";
import { Button } from "@/Components/ui/button";
import useChatStore from "@/store/useChatStore";
import { ChatMessage } from "./message";
import { sendOptimisticMessage } from "./useRoomChat";

function Chat({ roomId }: { roomId: string }) {
  const { data: session } = useSession();
  const playerId = session?.user?.id;
  const playerName = session?.user?.name || "Player";

  const [message, setMessage] = useState("");
  const messages = useChatStore((state) => state.messages);
  const isOpen = useChatStore((state) => state.isOpen);
  const unreadCount = useChatStore((state) => state.unreadCount);
  const setIsOpen = useChatStore((state) => state.setIsOpen);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setIsOpen]);

  if (!playerId) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    setMessage("");
    sendOptimisticMessage({
      roomId,
      playerId,
      playerName,
      content: trimmed,
    });
  };

  return (
    <div className="relative lg:hidden">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        variant="ghost"
        aria-label="Toggle match chat"
        aria-expanded={isOpen}
        className="relative h-10 w-10 text-ink-2 hover:text-foreground"
      >
        <MessageSquare className="h-[20px] w-[20px]" strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-medium text-brand-foreground">
            {unreadCount}
          </span>
        )}
      </Button>

      {/* Portal avoids header's backdrop-blur containing block trapping position: fixed */}
      {isClient &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex flex-col justify-end lg:hidden">
            <div
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Match chat"
              className="relative flex max-h-[72dvh] min-h-[320px] flex-col overflow-hidden rounded-t-2xl border-t border-border bg-card shadow-[0_-16px_48px_-16px_rgba(0,0,0,0.6)] pb-[env(safe-area-inset-bottom)]"
            >
              <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-border" aria-hidden="true" />
              <div className="flex items-center justify-between px-4 pt-2.5 pb-2">
                <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                  Match chat
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close chat"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 text-ink-2 hover:text-foreground"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
              <div
                ref={scrollRef}
                className="flex-1 min-h-0 overflow-y-auto px-4 py-2 no-scrollbar"
              >
                {messages.length > 0 ? (
                  <ChatMessage messages={messages} playerId={playerId} />
                ) : (
                  <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-2 text-ink-3">
                    <MessageSquare className="h-6 w-6 opacity-45" strokeWidth={1.5} />
                    <span className="text-sm">No messages yet</span>
                  </div>
                )}
              </div>
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 p-3 pt-2"
              >
                <Input
                  placeholder="Message..."
                  value={message}
                  aria-label="Chat message"
                  onChange={(e) => setMessage(e.target.value)}
                  className="h-10 bg-background/70"
                />
                <Button
                  variant="brand"
                  size="icon"
                  type="submit"
                  disabled={!message.trim()}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0"
                >
                  <Send className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function ChatWrapper({ roomId }: { roomId: string }) {
  return (
    <Suspense fallback={null}>
      <Chat roomId={roomId} />
    </Suspense>
  );
}

export default ChatWrapper;
