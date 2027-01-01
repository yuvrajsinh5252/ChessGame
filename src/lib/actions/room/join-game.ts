"use server";

import { auth } from "@/auth";
import { pusherServer } from "@/lib/pusher-server";
import { prisma } from "../../prisma";

export async function JoinGame({ roomId }: { roomId: string }) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    return "Error";
  }

  if (!roomId || typeof roomId !== "string") {
    return "Error";
  }

  try {
    await prisma.$transaction(async (tx) => {
      const room = await tx.player.findMany({
        where: {
          gameId: roomId,
        },
      });

      if (room.length === 0) throw new Error("Room not found");
      if (room.length >= 2) throw new Error("Room is full");

      const existingPlayer = await tx.player.findUnique({
        where: { id: playerId },
      });

      if (existingPlayer) throw new Error("Player already exists in a game");

      await tx.player.create({
        data: {
          id: playerId,
          gameId: roomId,
          color: room[0].color === "white" ? "black" : "white",
        },
      });
    });

    await pusherServer.trigger(`private-room-${roomId}`, "player-joined", {
      message: "A new player has joined the room",
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to join game:", error);
    return "Error";
  }
}
