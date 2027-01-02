"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import useChatStore from "@/store/useChatStore";
import { ChatMessage } from "./message";
import { sendOptimisticMessage } from "./useRoomChat";

const ChatSidebar = ({
  playerId,
  roomId,
  playerName,
  className = "",
}: {
  playerId: string;
  roomId: string;
  playerName: string;
  className?: string;
}) => {
  const [message, setMessage] = useState("");
  const messages = useChatStore((state) => state.messages);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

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
    <aside
      aria-label="Match chat"
      className={`flex flex-col rounded-lg border border-border bg-card overflow-hidden ${className}`}
    >
      <div className="flex items-center px-4 pt-3.5 pb-2.5">
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
          Match chat
        </h2>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-2 no-scrollbar"
      >
        {messages.length > 0 ? (
          <ChatMessage messages={messages} playerId={playerId} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-ink-3">
            <MessageSquare className="h-6 w-6 opacity-45" strokeWidth={1.5} />
            <p className="text-sm text-ink-3">No messages yet</p>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 p-3 pt-2"
      >
        <Input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message..."
          aria-label="Chat message"
          className="h-9 bg-background/70"
        />
        <Button
          variant="brand"
          size="icon"
          disabled={!message.trim()}
          type="submit"
          aria-label="Send message"
          className="h-9 w-9 shrink-0"
        >
          <Send className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </form>
    </aside>
  );
};

export default ChatSidebar;
