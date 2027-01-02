"use client";

import React, { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher";
import { getGameState, getPlayerColor } from "@/lib/actions/game/helper";
import { OnlineChessPiece } from "./onlinechessPiece";
import { LoadingBoard } from "../common/loadingBoard";
import useOnlineChessStore from "@/store/useOnlineChessStore";
import { PieceType } from "@/types/chess";
import { GameState, Player, winner } from "@/types/onlineChess";
import { handlePlayerMove } from "@/lib/actions/game/handle-move";
import { useThemeStore } from "@/store/useThemeStore";

export function OnlineBoard({
  roomId,
  playerId,
}: {
  roomId: string;
  playerId: string;
}) {
  const { boardTheme } = useThemeStore((state) => state);
  const {
    gameState,
    updateGameState,
    updatePlayersState,
    isValidMove,
    movePiece,
  } = useOnlineChessStore((state) => state);

  const [isLoading, setisLoading] = useState(true);
  const [playerColor, setPlayerColor] = useState<"white" | "black" | null>(
    null
  );
  const [selectedPiece, setSelectedPiece] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [prevPlayer, setPrevPlayer] = useState(gameState.currentPlayer);

  if (prevPlayer !== gameState.currentPlayer) {
    setPrevPlayer(gameState.currentPlayer);
    setSelectedPiece(null);
  }

  useEffect(() => {
    const fetchGameState = async () => {
      try {
        const data = await getGameState(roomId);
        const playerColour = await getPlayerColor(roomId);
        if (playerColour) setPlayerColor(playerColour);

        const recievedGameState: GameState = {
          board: JSON.parse(data.gameState.board),
          status: "in-progress",
          currentPlayer: data.gameState.currentPlayer as "white" | "black",
          lastMove: data.gameState.lastMove
            ? JSON.parse(data.gameState.lastMove)
            : null,
          eliminatedPieces: JSON.parse(data.gameState.eliminatedPiece) as {
            white: string[];
            black: string[];
          },
          kingCheckOrMoved: JSON.parse(data.gameState.kingCheckOrMoved),
          rookMoved: JSON.parse(data.gameState.rookMoved),
          isKingInCheck: data.gameState.isKingInCheck as "noCheck" | "K" | "k",
          canPromotePawn:
            data.gameState.canPawnPromote === "{}"
              ? null
              : JSON.parse(data.gameState.canPawnPromote),
          winner: data.gameState.winner as winner,
          movingPiece: null,
        };

        const recievedPlayers: Player[] = data.players.map((player: any) => ({
          id: player.id,
          color: player.color,
          gameId: player.gameId,
          drawRequest: player.drawRequest,
        }));

        updateGameState(recievedGameState);
        updatePlayersState(recievedPlayers);

        setisLoading(false);
      } catch (error) {
        console.error("Failed to fetch game state:", error);
      }
    };

    fetchGameState();

    const channel = pusherClient.subscribe(`private-room-${roomId}`);
    channel.bind("move", (data: GameState) => updateGameState(data));
    channel.bind("promote", (data: GameState) => updateGameState(data));
    channel.bind("resign", (data: { winner: winner; status: "resigned" }) =>
      updateGameState({
        ...gameState,
        winner: data.winner,
        status: data.status,
      })
    );
    channel.bind("drawAccepted", (data: { status: "draw" }) =>
      updateGameState({
        ...gameState,
        winner: data.status,
      })
    );
    channel.bind("drawDeclined", (data: { status: "declined" }) => {
      const currentPlayers = useOnlineChessStore.getState().players;
      const newPlayers: Player[] = currentPlayers.map((player) => ({
        ...player,
        drawRequest: data.status === "declined" ? false : true,
      }));
      updatePlayersState(newPlayers);
    });

    return () => {
      channel.unbind_all();
      pusherClient.unsubscribe(`private-room-${roomId}`);
    };
  }, [
    roomId,
    getGameState,
    updateGameState,
    setisLoading,
    pusherClient,
    updatePlayersState,
  ]);

  useEffect(() => {
    const newChnanel = pusherClient.subscribe(`private-user-${playerId}`);
    newChnanel.bind("draw", () => {
      const currentPlayers = useOnlineChessStore.getState().players;
      const newPlayers: Player[] = currentPlayers.map((player) =>
        player.id === playerId ? { ...player, drawRequest: true } : player
      );

      updatePlayersState(newPlayers);
    });

    return () => {
      newChnanel.unbind("draw");
      pusherClient.unsubscribe(`private-user-${playerId}`);
    };
  }, [pusherClient, updatePlayersState]);

  const handleDrop = async (
    e: React.DragEvent<HTMLDivElement>,
    toRow: number,
    toCol: number
  ) => {
    e.preventDefault();
    const [fromRow, fromCol] = e.dataTransfer
      .getData("text")
      .split(",")
      .map(Number);

    if (playerColor !== gameState.currentPlayer) return;
    const OriginalGameState = { ...gameState };

    movePiece(fromRow, fromCol, toRow, toCol, false);
    handlePlayerMove(
      roomId,
      { row: fromRow, col: fromCol },
      { row: toRow, col: toCol }
    ).then((res) => {
      if (res !== "Move successful") updateGameState(OriginalGameState);
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handlePieceClick = async (row: number, col: number) => {
    if (gameState.board && !gameState.board[row][col]) return;
    if (playerColor !== gameState.currentPlayer) return;
    if (
      gameState.currentPlayer === "black" &&
      gameState.board[row][col] === gameState.board[row][col]?.toUpperCase()
    )
      return;
    if (
      gameState.currentPlayer === "white" &&
      gameState.board[row][col] === gameState.board[row][col]?.toLowerCase()
    )
      return;

    setSelectedPiece((prev) => {
      if (!prev) return { row, col };
      if (prev.row === row && prev.col === col) return null;
      if (isValidMove(prev.row, prev.col, row, col)) {
        movePiece(prev.row, prev.col, row, col, false);
        return null;
      }
      return { row, col };
    });
  };

  const handleCellClick = async (row: number, col: number) => {
    if (
      selectedPiece &&
      isValidMove(selectedPiece.row, selectedPiece.col, row, col)
    ) {
      const OriginalGameState = { ...gameState };

      movePiece(selectedPiece.row, selectedPiece.col, row, col, false);
      setSelectedPiece(null);

      const res = await handlePlayerMove(roomId, selectedPiece, {
        row,
        col,
      });

      if (res !== "Move successful") updateGameState(OriginalGameState);
    } else handlePieceClick(row, col);
  };

  if (isLoading) return <LoadingBoard />;

  const isFlipped = playerColor === "black";

  return (
    <div
      className={`grid grid-cols-8 grid-rows-8 aspect-square w-full overflow-hidden rounded-[6px] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.72)] relative ${
        isFlipped ? "rotate-180" : ""
      }`}
    >
        {gameState?.board.map((row: any[], rowIndex: number) =>
          row.map((cell: PieceType, colIndex: number) => {
            const isLight = (rowIndex + colIndex) % 2 === 0;
            const isSelected =
              selectedPiece?.row === rowIndex &&
              selectedPiece?.col === colIndex;
            const isInCheck =
              gameState.isKingInCheck !== "noCheck" &&
              gameState.board[rowIndex][colIndex] === gameState.isKingInCheck;

            const showRank = isFlipped ? colIndex === 7 : colIndex === 0;
            const showFile = isFlipped ? rowIndex === 0 : rowIndex === 7;

            const isLastToSquare =
              gameState.lastMove?.toRow === rowIndex &&
              gameState.lastMove?.toCol === colIndex;

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`relative h-full w-full flex justify-center items-center transition-colors duration-75 ${
                  isLastToSquare ? "z-30" : ""
                } ${isLight ? boardTheme.light : boardTheme.dark}`}
                onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                onDragOver={handleDragOver}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${boardTheme.selected}`}
                  />
                )}
                {isInCheck && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#C03939]"
                  />
                )}
                {showRank && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute font-mono text-[10px] max-sm:text-[8px] font-medium leading-none select-none z-20 ${
                      isFlipped ? "bottom-0.5 right-1 rotate-180" : "top-0.5 left-1"
                    } ${
                      isInCheck
                        ? "text-[#EEF1F5]"
                        : isLight
                        ? "text-[#141920]/55"
                        : "text-[#EEF1F5]/75"
                    }`}
                  >
                    {8 - rowIndex}
                  </span>
                )}
                {showFile && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute font-mono text-[10px] max-sm:text-[8px] font-medium leading-none select-none z-20 ${
                      isFlipped ? "top-0.5 left-1 rotate-180" : "bottom-0.5 right-1"
                    } ${
                      isInCheck
                        ? "text-[#EEF1F5]"
                        : isLight
                        ? "text-[#141920]/55"
                        : "text-[#EEF1F5]/75"
                    }`}
                  >
                    {String.fromCharCode(97 + colIndex)}
                  </span>
                )}

                <OnlineChessPiece
                  type={cell}
                  movingPiece={gameState.movingPiece}
                  position={{ row: rowIndex, col: colIndex }}
                  lastMove={gameState.lastMove}
                  currentPlayer={gameState.currentPlayer}
                  playerColor={playerColor!}
                  setSelectedPiece={setSelectedPiece}
                  highlight={
                    !!selectedPiece &&
                    isValidMove(
                      selectedPiece.row,
                      selectedPiece.col,
                      rowIndex,
                      colIndex
                    )
                  }
                />
              </div>
            );
          })
        )}
    </div>
  );
}
