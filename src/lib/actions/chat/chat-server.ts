"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

const MAX_MESSAGE_LENGTH = 500;

export async function sendMessage(
  roomId: string,
  message: string,
  clientId?: string
) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  if (!roomId || typeof roomId !== "string") {
    throw new Error("Invalid room ID");
  }

  const content = typeof message === "string" ? message.trim() : "";
  if (!content || content.length > MAX_MESSAGE_LENGTH) {
    throw new Error("Message must be between 1 and 500 characters");
  }

  const participant = await prisma.player.findFirst({
    where: {
      gameId: roomId,
      id: playerId,
    },
    select: { id: true },
  });

  if (!participant) {
    throw new Error("Forbidden");
  }

  const playerName = (session.user?.name || "Player").slice(0, 100);

  try {
    const chatMessage = await prisma.chatMessage.create({
      data: {
        content,
        userId: playerId,
        userName: playerName,
        roomId,
      },
    });

    await pusherServer.trigger(`private-chat-${roomId}`, "chat", {
      message: content,
      playerId,
      name: playerName,
      id: chatMessage.id,
      clientId: typeof clientId === "string" ? clientId.slice(0, 80) : undefined,
      timestamp: chatMessage.createdAt,
    });

    return chatMessage;
  } catch (error) {
    console.error("Failed to send message:", error);
    throw new Error("Failed to send message");
  }
}

export async function getMessages(roomId: string) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  if (!roomId || typeof roomId !== "string") {
    return [];
  }

  const participant = await prisma.player.findFirst({
    where: {
      gameId: roomId,
      id: playerId,
    },
    select: { id: true },
  });

  if (!participant) {
    throw new Error("Forbidden");
  }

  try {
    return await prisma.chatMessage.findMany({
      where: { roomId },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    console.error("Failed to get messages:", error);
    return [];
  }
}
