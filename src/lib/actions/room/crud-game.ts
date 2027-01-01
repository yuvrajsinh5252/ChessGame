"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  initialBoard,
  initialRookMoved,
  intitialkingCheckOrMoved,
} from "@/utils/initialSetup";

export async function DeleteRoom(roomId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("Unauthorized");
  }

  if (!roomId || typeof roomId !== "string") {
    throw new Error("Invalid room ID");
  }

  const game = await prisma.game.findUnique({
    where: { roomId },
    include: { players: true },
  });

  if (!game) {
    throw new Error("Room not found");
  }

  const isParticipant = game.players.some((p) => p.id === userId);
  if (!isParticipant) {
    throw new Error("Forbidden");
  }

  const isWaitingRoom = game.players.length <= 1;
  const isFinished = !!game.winner && game.winner !== "none";
  if (!isWaitingRoom && !isFinished) {
    throw new Error("Cannot delete an active game");
  }

  await prisma.$transaction([
    prisma.player.deleteMany({
      where: {
        gameId: roomId,
      },
    }),
    prisma.game.delete({
      where: {
        roomId,
      },
    }),
  ]);
}

export async function CreateRoom() {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  const existingPlayer = await prisma.player.findUnique({
    where: { id: playerId },
    select: { id: true },
  });
  if (existingPlayer) {
    throw new Error("Already in a game");
  }

  const createdRoom = await prisma.game.create({
    data: {
      board: JSON.stringify(initialBoard),
      currentPlayer: "white",
      lastMove: JSON.stringify({}),
      eliminatedPiece: JSON.stringify({ white: [], black: [] }),
      kingCheckOrMoved: JSON.stringify(intitialkingCheckOrMoved),
      rookMoved: JSON.stringify(initialRookMoved),
      canPawnPromote: JSON.stringify({}),
      players: {
        create: {
          id: playerId,
          color: "white",
        },
      },
    },
  });

  return { roomId: createdRoom.roomId };
}
