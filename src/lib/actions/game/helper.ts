"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { Board } from "@/store/useChessStore";
import { GameState, winner } from "@/types/onlineChess";
import { isCheckMate, isKingInCheck } from "@/utils/kingCheck";
import { updateGameResults } from "./rating";

const ALLOWED_PROMOTION_PIECES = new Set(["Q", "R", "B", "N"]);

// This function is used to get the game state from the database
export async function getGameState(gameId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Unauthorized");

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  const game = await prisma.game.findUnique({ where: { roomId: gameId } });
  if (!game) throw new Error("Game not found");

  const players = await prisma.player.findMany({
    where: { gameId },
  });

  if (!players.some((p) => p.id === userId)) {
    throw new Error("Forbidden");
  }

  return { gameState: game, players };
}

export async function getPlayerColor(gameId?: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Unauthorized");

  const player = await prisma.player.findUnique({ where: { id: userId } });
  if (!player) return null;
  if (gameId && player.gameId !== gameId) return null;

  return player.color as "white" | "black";
}

export async function getOpponentPlayerName(gameId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Unauthorized");

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  const players = await prisma.player.findMany({
    where: { gameId },
  });

  if (!players.some((p) => p.id === userId)) {
    throw new Error("Forbidden");
  }

  const opponentPlayer = players.find((p) => p.id !== userId);
  if (!opponentPlayer) return "Opponent";

  const opponent = await prisma.user.findUnique({
    where: { id: opponentPlayer.id },
    select: { name: true },
  });

  return opponent?.name || "Opponent";
}

export async function serverPawnPromote(
  gameId: string,
  { row, col, piece }: { row: number; col: number; piece: string }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Unauthorized");

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  if (!ALLOWED_PROMOTION_PIECES.has(piece)) {
    throw new Error("Invalid promotion piece");
  }

  if (
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    row < 0 ||
    row > 7 ||
    col < 0 ||
    col > 7
  ) {
    throw new Error("Invalid promotion coordinates");
  }

  const game = await prisma.game.findUnique({
    where: { roomId: gameId },
    include: { players: true },
  });
  if (!game) throw new Error("Game not found");

  if (game.winner && game.winner !== "none") {
    throw new Error("Game already ended");
  }

  const caller = game.players.find((p) => p.id === userId);
  if (!caller || caller.color !== game.currentPlayer) {
    throw new Error("Forbidden");
  }

  const pendingPromotion = game.canPawnPromote
    ? (JSON.parse(game.canPawnPromote) as { row?: number; col?: number })
    : null;

  if (
    !pendingPromotion ||
    pendingPromotion.row !== row ||
    pendingPromotion.col !== col
  ) {
    throw new Error("No matching pawn promotion pending");
  }

  const board: Board = JSON.parse(game.board);
  const lastMove = game.lastMove ? JSON.parse(game.lastMove) : null;
  const rookMoved = JSON.parse(game.rookMoved);
  const kingCheckOrMoved = JSON.parse(game.kingCheckOrMoved);
  const eliminatedPieces = JSON.parse(game.eliminatedPiece);
  const currentPlayer = game.currentPlayer as "white" | "black";

  const newBoard = board.map((r) => [...r]);
  newBoard[row][col] = currentPlayer === "black" ? piece.toLowerCase() : piece;

  const nextPlayer = currentPlayer === "white" ? "black" : "white";
  const checkMateResult = isCheckMate(newBoard, nextPlayer);
  // isCheckMate returns the checkmated king's color; normalize winner to the winning color
  const nextWinner: winner =
    checkMateResult === "white"
      ? "black"
      : checkMateResult === "black"
      ? "white"
      : checkMateResult === "noCheckMate"
      ? "none"
      : checkMateResult;

  const gameState: GameState = {
    board: newBoard,
    currentPlayer: nextPlayer,
    winner: nextWinner,
    isKingInCheck: isKingInCheck(newBoard, nextPlayer)
      ? currentPlayer === "black"
        ? "K"
        : "k"
      : "noCheck",
    canPromotePawn: null,
    status: "in-progress",
    eliminatedPieces: eliminatedPieces,
    lastMove: lastMove,
    kingCheckOrMoved: kingCheckOrMoved,
    rookMoved: rookMoved,
    movingPiece: null,
  };

  const updated = await prisma.game.updateMany({
    where: {
      roomId: gameId,
      OR: [{ winner: "none" }, { winner: null }],
      currentPlayer,
      canPawnPromote: game.canPawnPromote,
    },
    data: {
      currentPlayer: nextPlayer,
      winner: nextWinner,
      board: JSON.stringify(newBoard),
      isKingInCheck: gameState.isKingInCheck,
      canPawnPromote: JSON.stringify({}),
    },
  });

  if (updated.count !== 1) {
    throw new Error("Promotion conflict");
  }

  if (nextWinner !== "none") {
    const player1 = game.players.find((p) => p.color === "white");
    const player2 = game.players.find((p) => p.color === "black");
    if (player1?.id && player2?.id) {
      const isDraw = nextWinner === "draw" || nextWinner === "stalemate";
      const winnerId =
        nextWinner === "white"
          ? player1.id
          : nextWinner === "black"
          ? player2.id
          : null;
      await updateGameResults(winnerId, player1.id, player2.id, isDraw, gameId);
    }
  }

  await pusherServer.trigger(`private-room-${gameId}`, "promote", gameState);

  return "Pawn promoted successfully";
}

export async function handlePlayerResign(gameId: string) {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) throw new Error("Unauthorized");

  if (!gameId || typeof gameId !== "string") {
    throw new Error("Invalid game ID");
  }

  const game = await prisma.game.findUnique({
    where: { roomId: gameId },
    include: { players: true },
  });
  if (!game) throw new Error("Game not found");

  const resigningPlayer = game.players.find((p) => p.id === playerId);
  const winningPlayer = game.players.find((p) => p.id !== playerId);

  if (!resigningPlayer || !winningPlayer) throw new Error("Forbidden");

  const claimed = await prisma.game.updateMany({
    where: {
      roomId: gameId,
      OR: [{ winner: "none" }, { winner: null }],
    },
    data: {
      winner: winningPlayer.color,
    },
  });

  if (claimed.count !== 1) {
    throw new Error("Game already ended");
  }

  await updateGameResults(
    winningPlayer.id,
    resigningPlayer.id,
    winningPlayer.id,
    false,
    gameId
  );

  await pusherServer.trigger(`private-room-${gameId}`, "resign", {
    winner: winningPlayer.color,
    status: "resigned",
  });

  return "Player resigned";
}

export async function deleteGame(gameId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return "Unauthorized";

  if (!gameId || typeof gameId !== "string") return "Error";

  try {
    const game = await prisma.game.findUnique({
      where: { roomId: gameId },
      include: { players: true },
    });
    if (!game) throw new Error("Game not found");

    const isParticipant = game.players.some((p) => p.id === userId);
    if (!isParticipant) return "Forbidden";

    const isFinished = !!game.winner && game.winner !== "none";
    const isWaitingRoom = game.players.length <= 1;
    if (!isFinished && !isWaitingRoom) {
      return "Error";
    }

    await prisma.$transaction([
      prisma.player.deleteMany({ where: { gameId } }),
      prisma.game.delete({ where: { roomId: gameId } }),
    ]);
    return "Game deleted";
  } catch (error) {
    console.error("Failed to delete game:", error);
    return "Error";
  }
}
