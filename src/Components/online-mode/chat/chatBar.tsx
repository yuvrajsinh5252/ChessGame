import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { getMessages, sendMessage } from "@/lib/actions/chat/chat-server";
import { pusherClient } from "@/lib/pusher";
import useChatStore from "@/store/useChatStore";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useStore } from "zustand";
import { ChatMessage } from "./message";
import { MessageSquare, Send } from "lucide-react";

const ChatSidebar = ({
  playerId,
  roomId,
}: {
  playerId: string;
  roomId: string;
  playerName: string;
}) => {
  const [message, setMessage] = useState("");
  const chatStore = useStore(useChatStore, (state) => state);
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
    if (!roomId) return;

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

    const messageHandler = (data: {
      message: string;
      playerId: string;
      name: string;
    }) => {
      const newMessage = {
        id: roomId,
        user: data.playerId,
        name: data.name,
        content: data.message,
        timestamp: new Date(),
      };

      if (!chatRoomId) setRoomId(roomId);

      if (data.playerId !== playerId) {
        setMessageSeen([messageSeen[0] + 1, messages.length]);

        toast("New message", {
          duration: 5000,
          description: data.message,
        });
      }
      addMessage(newMessage);
    };

    const channel = pusherClient.subscribe(`private-chat-${roomId}`);
    channel.bind("chat", messageHandler);

    return () => {
      channel.unbind("chat", messageHandler);
      pusherClient.unsubscribe(`private-chat-${roomId}`);
    };
  }, [
    roomId,
    addMessage,
    playerId,
    chatRoomId,
    messages.length,
    setMessageSeen,
    setMessages,
    setRoomId,
  ]);

  return (
    <aside
      aria-label="Match chat"
      className="hidden lg:flex w-80 shrink-0 flex-col h-[min(92vw,calc(100svh-19.5rem))] max-h-[560px] rounded-lg border border-border bg-card overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
          Match chat
        </h2>
        <div className="flex items-center gap-1.5 text-xs font-medium text-sage">
          <span
            className="live-dot h-1.5 w-1.5 rounded-full bg-sage"
            aria-hidden="true"
          />
          Live
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto px-4 py-2 no-scrollbar"
        ref={(el) => {
          if (el) {
            el.scrollTop = el.scrollHeight;
          }
        }}
      >
        {messages && messages.length > 0 ? (
          <ChatMessage messages={messages} playerId={playerId} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-ink-3">
            <MessageSquare className="h-6 w-6 opacity-45" strokeWidth={1.5} />
            <p className="text-sm text-ink-3">No messages yet</p>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (message.trim()) {
            sendMessage(roomId, message);
            setMessage("");
          }
        }}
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
