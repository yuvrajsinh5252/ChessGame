"use server";

import { auth } from "@/auth";
import { pusherServer } from "@/lib/pusher-server";
import { prisma } from "../../prisma";
import { updateGameResults } from "./rating";

export async function handlePlayerDraw(gameId: string) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    return "Unauthorized";
  }

  if (!gameId || typeof gameId !== "string") {
    return "Error";
  }

  try {
    const game = await prisma.game.findUnique({
      where: { roomId: gameId },
      include: { players: true },
    });
    if (!game || (game.winner && game.winner !== "none")) {
      throw new Error("Game not active");
    }

    const caller = game.players.find((p) => p.id === playerId);
    const opponent = game.players.find((p) => p.id !== playerId);
    if (!caller || !opponent) {
      throw new Error("Player not found");
    }

    await prisma.player.update({
      where: { id: opponent.id },
      data: {
        drawRequest: true,
      },
    });

    await pusherServer.trigger(`private-user-${opponent.id}`, "draw", {
      status: "draw",
    });
    return "Player requested draw";
  } catch (error) {
    console.error("Error requesting draw:", error);
    return "Error";
  }
}

export async function drawAccepted(gameId: string) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  const game = await prisma.game.findUnique({
    where: { roomId: gameId },
    include: { players: true },
  });
  if (!game || game.players.length < 2) {
    throw new Error("Game not found");
  }

  const caller = game.players.find((p) => p.id === playerId);
  if (!caller || !caller.drawRequest) {
    throw new Error("Forbidden");
  }

  const claimed = await prisma.game.updateMany({
    where: {
      roomId: gameId,
      OR: [{ winner: "none" }, { winner: null }],
    },
    data: {
      winner: "draw",
    },
  });

  if (claimed.count !== 1) {
    throw new Error("Game already ended");
  }

  await prisma.player.updateMany({
    where: { gameId },
    data: { drawRequest: false },
  });

  await updateGameResults(
    null,
    game.players[0].id,
    game.players[1].id,
    true,
    gameId
  );

  await pusherServer.trigger(`private-room-${gameId}`, "drawAccepted", {
    status: "draw",
  });
  return "Draw accepted";
}

export async function drawDeclined(gameId: string) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  const game = await prisma.game.findUnique({
    where: { roomId: gameId },
    include: { players: true },
  });
  if (!game) {
    throw new Error("Game not found");
  }

  const isParticipant = game.players.some((p) => p.id === playerId);
  if (!isParticipant) {
    throw new Error("Forbidden");
  }

  await prisma.player.updateMany({
    where: { gameId },
    data: {
      drawRequest: false,
    },
  });

  await pusherServer.trigger(`private-room-${gameId}`, "drawDeclined", {
    status: "declined",
  });
  return "Draw declined";
}
