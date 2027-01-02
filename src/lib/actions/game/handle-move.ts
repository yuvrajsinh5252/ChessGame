"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { Board } from "@/store/useChessStore";
import { GameState, winner } from "@/types/onlineChess";
import { checkCastling } from "@/utils/castle";
import { CheckEnpassant } from "@/utils/enpassant";
import { isCheckMate, isKingInCheck } from "@/utils/kingCheck";
import { isMovePossible } from "@/utils/possibleMove";
import { promotePawn } from "@/utils/promotePawn";
import { updateGameResults } from "./rating";

function isValidCoord(pos: { row: number; col: number } | undefined): boolean {
  return (
    !!pos &&
    Number.isInteger(pos.row) &&
    Number.isInteger(pos.col) &&
    pos.row >= 0 &&
    pos.row <= 7 &&
    pos.col >= 0 &&
    pos.col <= 7
  );
}

export async function handlePlayerMove(
  gameId: string,
  from: { row: number; col: number },
  to: { row: number; col: number }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return "Unauthorized";
  }

  if (!gameId || typeof gameId !== "string") {
    return "Error";
  }

  if (!isValidCoord(from) || !isValidCoord(to)) {
    return "Error";
  }

  try {
    const game = await prisma.game.findUnique({
      where: { roomId: gameId },
      include: { players: true },
    });
    if (!game) throw new Error("Game not found");

    if (game.winner && game.winner !== "none") {
      throw new Error("Game already ended");
    }

    if (game.canPawnPromote && game.canPawnPromote !== "{}") {
      throw new Error("Pawn promotion pending");
    }

    const playerRecord = game.players.find((p) => p.id === userId);
    if (!playerRecord) throw new Error("Forbidden");

    if (playerRecord.color !== game.currentPlayer) {
      throw new Error("Not your turn");
    }

    const board: Board = JSON.parse(game.board);
    const lastMove = game.lastMove ? JSON.parse(game.lastMove) : null;
    const rookMoved = JSON.parse(game.rookMoved);
    const kingCheckOrMoved = JSON.parse(game.kingCheckOrMoved);
    const eliminatedPieces = JSON.parse(game.eliminatedPiece);
    const currentPlayer = game.currentPlayer as "white" | "black";

    const newBoard = board.map((row) => row.slice());
    const piece = newBoard[from.row][from.col];
    if (!piece) throw new Error("No piece found");

    const isWhitePiece = piece === piece.toUpperCase();
    if (
      (currentPlayer === "white" && !isWhitePiece) ||
      (currentPlayer === "black" && isWhitePiece)
    )
      throw new Error("Invalid move");

    let EliminatedPiece = null;

    if (
      isMovePossible(
        newBoard,
        from.row,
        from.col,
        to.row,
        to.col,
        currentPlayer,
        lastMove,
        rookMoved,
        kingCheckOrMoved
      )
    ) {
      if (
        lastMove &&
        CheckEnpassant(
          newBoard,
          {
            fromRow: from.row,
            fromCol: from.col,
            toRow: to.row,
            toCol: to.col,
          },
          lastMove
        )
      ) {
        EliminatedPiece = newBoard[lastMove.toRow][lastMove.toCol];
        newBoard[lastMove.toRow][lastMove.toCol] = null;
      }

      const data = checkCastling(
        from.row,
        from.col,
        to.row,
        to.col,
        newBoard,
        currentPlayer,
        rookMoved,
        kingCheckOrMoved
      );

      if (data) {
        // Disallow castling out of or through check
        if (isKingInCheck(board, currentPlayer)) {
          throw new Error("Cannot castle while in check");
        }
        const passCol = (from.col + to.col) / 2;
        const passBoard = board.map((row) => row.slice());
        passBoard[from.row][passCol] = piece;
        passBoard[from.row][from.col] = null;
        if (isKingInCheck(passBoard, currentPlayer)) {
          throw new Error("Cannot castle through check");
        }

        newBoard[from.row][data.rookCol] = null;
        newBoard[from.row][data.newRookCol] = data.rook;
      }

      if (newBoard[to.row][to.col]) EliminatedPiece = newBoard[to.row][to.col];
      newBoard[to.row][to.col] = piece;
      newBoard[from.row][from.col] = null;

      if (isKingInCheck(newBoard, currentPlayer))
        throw new Error("Invalid move");
    } else throw new Error("Invalid move");

    const newCurrentPlayer = currentPlayer === "white" ? "black" : "white";
    let OpponentKingCheck = false;
    if (isKingInCheck(newBoard, currentPlayer === "white" ? "black" : "white"))
      OpponentKingCheck = true;

    const gameState: GameState = {
      board: newBoard,
      isKingInCheck: OpponentKingCheck
        ? currentPlayer === "white"
          ? "k"
          : "K"
        : "noCheck",
      kingCheckOrMoved:
        piece === "K" || piece === "k" || OpponentKingCheck
          ? {
              ...kingCheckOrMoved,
              ...(piece === "K" || piece === "k" ? { [currentPlayer]: true } : {}),
              ...(OpponentKingCheck
                ? { [currentPlayer === "white" ? "black" : "white"]: true }
                : {}),
            }
          : kingCheckOrMoved,
      rookMoved: {
        ...rookMoved,
        [currentPlayer]: {
          left:
            (from.col === 0 &&
              from.row === 0 &&
              board[from.row][from.col] == "r") ||
            (from.col === 0 &&
              from.row === 7 &&
              board[from.row][from.col] == "R") ||
            rookMoved[currentPlayer].left,
          right:
            (from.col === 7 &&
              from.row === 0 &&
              board[from.row][from.col] == "r") ||
            (from.col === 7 &&
              from.row === 7 &&
              board[from.row][from.col] == "R") ||
            rookMoved[currentPlayer].right,
        },
      },
      currentPlayer: newCurrentPlayer,
      status: "in-progress",
      lastMove: {
        fromRow: from.row,
        fromCol: from.col,
        toRow: to.row,
        toCol: to.col,
      },
      eliminatedPieces: {
        ...eliminatedPieces,
        [currentPlayer === "white" ? "black" : "white"]: [
          ...eliminatedPieces[currentPlayer === "white" ? "black" : "white"],
          EliminatedPiece,
        ],
      },
      canPromotePawn: promotePawn(
        board,
        from.row,
        from.col,
        to.row,
        to.col,
        currentPlayer
      ),
      winner: "none",
      movingPiece: null,
    };

    const res = isCheckMate(newBoard, newCurrentPlayer);
    // isCheckMate returns the checkmated king's color; normalize winner to the winning color
    const nextWinner: winner =
      res === "white"
        ? "black"
        : res === "black"
        ? "white"
        : res === "noCheckMate"
        ? "none"
        : res;

    if (gameState.canPromotePawn) {
      gameState.currentPlayer = currentPlayer;
      gameState.status = "promote";
      gameState.winner = "none";
    } else {
      gameState.winner = nextWinner;
    }

    const finalWinner: winner = gameState.canPromotePawn ? "none" : nextWinner;

    // Atomically persist move only if game is still active and on the expected turn
    const updated = await prisma.game.updateMany({
      where: {
        roomId: gameId,
        OR: [{ winner: "none" }, { winner: null }],
        currentPlayer: currentPlayer,
      },
      data: {
        board: JSON.stringify(newBoard),
        winner: finalWinner,
        currentPlayer: gameState.canPromotePawn
          ? currentPlayer
          : newCurrentPlayer,
        lastMove: JSON.stringify(gameState.lastMove),
        kingCheckOrMoved: JSON.stringify(gameState.kingCheckOrMoved),
        rookMoved: JSON.stringify(gameState.rookMoved),
        isKingInCheck: gameState.isKingInCheck,
        eliminatedPiece: JSON.stringify(gameState.eliminatedPieces),
        canPawnPromote: JSON.stringify(
          gameState.canPromotePawn === null ? {} : gameState.canPromotePawn
        ),
      },
    });

    if (updated.count !== 1) {
      return "Error";
    }

    if (finalWinner === "draw" || finalWinner === "stalemate") {
      await prisma.stats.updateMany({
        data: {
          draws: {
            increment: 1,
          },
        },
      });
    }

    const player1 = game.players.find((p) => p.color === "white");
    const player2 = game.players.find((p) => p.color === "black");

    if (finalWinner !== "none" && player1?.id && player2?.id) {
      const isDraw = finalWinner === "draw" || finalWinner === "stalemate";
      const winnerId =
        finalWinner === "white"
          ? player1.id
          : finalWinner === "black"
          ? player2.id
          : null;

      await updateGameResults(winnerId, player1.id, player2.id, isDraw, gameId);
    }

    await pusherServer.trigger(`private-room-${gameId}`, "move", gameState);

    return "Move successful";
  } catch (error) {
    console.error("Failed to handle move:", error);
    return "Error";
  }
}
