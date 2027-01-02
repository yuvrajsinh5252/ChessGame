"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { pusherClient } from "@/lib/pusher";
import { getMessages, sendMessage } from "@/lib/actions/chat/chat-server";
import useChatStore from "@/store/useChatStore";

interface ChatEventPayload {
  id?: string;
  clientId?: string;
  message: string;
  playerId: string;
  name: string;
  timestamp?: string | Date;
}

/**
 * Single room-level chat subscription hook.
 * Mounted once in the room page so desktop and mobile UIs never double-subscribe.
 */
export function useRoomChat(roomId: string | null, playerId?: string) {
  useEffect(() => {
    if (!roomId || !playerId) return;

    let cancelled = false;
    const store = useChatStore.getState();
    store.setRoomId(roomId);

    const fetchMessages = async () => {
      const history = await getMessages(roomId);
      if (cancelled) return;

      const mapped = history.map((msg) => ({
        id: msg.id,
        user: msg.userId,
        name: msg.userName,
        content: msg.content,
        timestamp: new Date(msg.createdAt),
      }));

      // Preserve any in-flight optimistic messages that haven't landed in history yet
      const current = useChatStore.getState().messages;
      const pending = current.filter(
        (m) =>
          m.pending &&
          !mapped.some((s) => s.user === m.user && s.content === m.content)
      );

      useChatStore.getState().setMessages([...mapped, ...pending]);
    };

    fetchMessages();

    const messageHandler = (data: ChatEventPayload) => {
      const chatStore = useChatStore.getState();
      const id =
        data.id ||
        `${data.playerId}-${data.timestamp ? new Date(data.timestamp).getTime() : Date.now()}`;

      chatStore.addMessage({
        id,
        clientId: data.clientId,
        user: data.playerId,
        name: data.name,
        content: data.message,
        timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
        pending: false,
      });

      if (data.playerId !== playerId) {
        const isDesktop =
          typeof window !== "undefined" &&
          window.matchMedia("(min-width: 1024px)").matches;

        if (!isDesktop && !chatStore.isOpen) {
          chatStore.incrementUnread();
          toast(data.name || "New message", {
            duration: 4000,
            description: data.message,
            action: {
              label: "View",
              onClick: () => {
                useChatStore.getState().setIsOpen(true);
              },
            },
          });
        }
      }
    };

    const channel = pusherClient.subscribe(`private-chat-${roomId}`);
    channel.bind("chat", messageHandler);

    return () => {
      cancelled = true;
      channel.unbind("chat", messageHandler);
      pusherClient.unsubscribe(`private-chat-${roomId}`);
    };
  }, [roomId, playerId]);
}

/**
 * Optimistically adds a chat message immediately, then confirms it with the server.
 */
export async function sendOptimisticMessage({
  roomId,
  playerId,
  playerName,
  content,
}: {
  roomId: string;
  playerId: string;
  playerName: string;
  content: string;
}) {
  const trimmed = content.trim();
  if (!trimmed) return;

  const clientId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const store = useChatStore.getState();
  store.addMessage({
    id: clientId,
    clientId,
    user: playerId,
    name: playerName,
    content: trimmed,
    timestamp: new Date(),
    pending: true,
  });

  try {
    const saved = await sendMessage(roomId, trimmed, clientId);
    // Confirm in place immediately (idempotent with the incoming Pusher event)
    useChatStore.getState().addMessage({
      id: saved.id,
      clientId,
      user: saved.userId,
      name: saved.userName,
      content: saved.content,
      timestamp: new Date(saved.createdAt),
      pending: false,
    });
  } catch {
    useChatStore.getState().removeMessage(clientId);
    toast.error("Could not send message");
  }
}
