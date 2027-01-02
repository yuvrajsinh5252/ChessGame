"use client";

import { Suspense, useEffect, useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { Input } from "@/Components/ui/input";
import useChatStore from "@/store/useChatStore";
import { pusherClient } from "@/lib/pusher";
import { getMessages, sendMessage } from "@/lib/actions/chat/chat-server";
import { ChatMessage } from "./message";
import { toast } from "sonner";
import { Button } from "@/Components/ui/button";

function Chat({ roomId }: { roomId: string }) {
  const { data: session } = useSession();
  const playerId = session?.user?.id;
  const playerName = session?.user?.name;

  const [message, setMessage] = useState("");
  const chatStore = useChatStore((state) => state);
  const { isOpen, setIsOpen } = useChatStore((state) => state);
  const [messageSeen, setMessageSeen] = useState([0, 0]);

  const {
    messages,
    addMessage,
    setRoomId,
    roomId: chatRoomId,
    setMessages,
  } = chatStore! || {
    messages: [],
    setRoomId() {},
    addMessage: () => {},
    setMessages: () => {},
  };

  useEffect(() => {
    const fetchMessages = async () => {
      const messages = await getMessages(roomId);
      const mapped = messages.map((msg) => ({
        id: msg.roomId,
        user: msg.userId,
        name: msg.userName,
        content: msg.content,
        timestamp: msg.createdAt,
      }));
      setMessages(mapped);
    };

    fetchMessages();

    const channel = pusherClient.subscribe(`private-chat-${roomId}`);
    channel.bind(
      "chat",
      (data: { message: string; playerId: string; name: string }) => {
        const newMessage = {
          id: roomId,
          user: data.playerId,
          name: data.name,
          content: data.message,
          timestamp: new Date(),
        };

        if (!chatRoomId) setRoomId(roomId);

        if (data.playerId !== playerId && !isOpen) {
          setMessageSeen([messageSeen[0] + 1, messages.length]);

          toast("New message", {
            duration: 5000,
            action: (
              <Button
                className="lg:hidden"
                variant="outline"
                size="sm"
                onClick={() => {
                  setMessageSeen([0, messages.length]);
                  setIsOpen(true);
                  toast.dismiss();
                }}
              >
                View
              </Button>
            ),
            description: data.message,
          });
        }
        addMessage(newMessage);
      }
    );

    return () => {
      channel.unbind("chat");
      pusherClient.unsubscribe(`private-chat-${roomId}`);
    };
  }, [roomId, addMessage, playerId, setIsOpen, setMessageSeen]);

  if (!playerId || !playerName) return null;

  return (
    <div className="relative z-50 lg:hidden">
      <Button
        onClick={() => {
          setIsOpen(!isOpen);
          setMessageSeen([0, messages.length]);
        }}
        size="icon"
        variant="ghost"
        aria-label="Toggle match chat"
        className="relative h-10 w-10 text-ink-2 hover:text-foreground"
      >
        <MessageSquare className="h-[20px] w-[20px]" strokeWidth={1.75} />
        {messageSeen[0] > 0 && (
          <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-medium text-brand-foreground">
            {messageSeen[0]}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="fixed inset-x-3 bottom-3 z-[60] flex max-h-[65dvh] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-[0_20px_50px_-16px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                Match chat
              </h2>
              <span
                className="live-dot h-1.5 w-1.5 rounded-full bg-sage"
                aria-hidden="true"
              />
            </div>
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
            className="flex-1 overflow-y-auto px-4 py-2 min-h-[200px] max-h-[340px] no-scrollbar"
            ref={(el) => {
              if (el) {
                el.scrollTop = el.scrollHeight;
              }
            }}
          >
            {messages && messages.length > 0 ? (
              <ChatMessage messages={messages} playerId={playerId} />
            ) : (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-ink-3">
                <MessageSquare className="h-6 w-6 opacity-45" strokeWidth={1.5} />
                <span className="text-sm">No messages yet</span>
              </div>
            )}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (message.trim()) {
                const text = message;
                setMessage("");
                await sendMessage(roomId, text);
              }
            }}
            className="flex items-center gap-2 p-3 pt-2"
          >
            <Input
              placeholder="Message..."
              value={message}
              aria-label="Chat message"
              onChange={(e) => setMessage(e.target.value)}
              className="h-9 bg-background/70"
            />
            <Button
              variant="brand"
              size="icon"
              type="submit"
              disabled={!message.trim()}
              aria-label="Send message"
              className="h-9 w-9 shrink-0"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </form>
        </div>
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
