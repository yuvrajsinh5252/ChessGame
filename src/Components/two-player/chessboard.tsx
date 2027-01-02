"use client";

import { useChessStore } from "@/store/useChessStore";
import { ChessPiece } from "./chessPiece";
import { useState } from "react";
import useStore from "@/lib/hooks/useStore";
import { initialBoard } from "@/utils/initialSetup";
import { LoadingBoard } from "../common/loadingBoard";
import { useThemeStore } from "@/store/useThemeStore";

export default function ChessBoard() {
  const { boardTheme } = useThemeStore((state) => state);
  const store = useStore(useChessStore, (state) => state);
  const isLoading = !store;
  const {
    board,
    movePiece,
    isValidMove,
    isKingInCheck,
    currentPlayer,
    lastMove,
    movingPiece,
    computer,
  } = store! || {
    board: initialBoard,
    movePiece: () => false,
    isValidMove: () => false,
    isKingInCheck: "noCheck",
    currentPlayer: "white",
  };
  const [selectedPiece, setSelectedPiece] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [prevPlayer, setPrevPlayer] = useState(currentPlayer);

  if (prevPlayer !== currentPlayer) {
    setPrevPlayer(currentPlayer);
    setSelectedPiece(null);
  }

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    toRow: number,
    toCol: number
  ) => {
    e.preventDefault();
    const [fromRow, fromCol] = e.dataTransfer
      .getData("text")
      .split(",")
      .map(Number);
    if (isValidMove(fromRow, fromCol, toRow, toCol)) {
      movePiece(fromRow, fromCol, toRow, toCol, false);
      setSelectedPiece(null);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handlePieceClick = (row: number, col: number) => {
    if (board && !board[row][col]) return;
    if (
      currentPlayer === "black" &&
      board[row][col] === board[row][col]?.toUpperCase()
    )
      return;
    if (
      currentPlayer === "white" &&
      board[row][col] === board[row][col]?.toLowerCase()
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

  const handleSquareClick = (row: number, col: number) => {
    if (
      selectedPiece &&
      isValidMove(selectedPiece.row, selectedPiece.col, row, col)
    ) {
      movePiece(selectedPiece.row, selectedPiece.col, row, col, false);
      setSelectedPiece(null);
    } else handlePieceClick(row, col);
  };

  if (isLoading) return <LoadingBoard />;

  const isFlipped = computer === "white";

  return (
    <div
      className={`grid grid-cols-8 grid-rows-8 aspect-square w-full overflow-hidden rounded-[6px] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.72)] relative ${
        isFlipped ? "rotate-180" : ""
      }`}
    >
        {board.map((row, rowIndex) =>
          row.map((piece, colIndex) => {
            const isLight = (rowIndex + colIndex) % 2 === 0;
            const isSelected =
              selectedPiece?.row === rowIndex &&
              selectedPiece?.col === colIndex;
            const isInCheck =
              isKingInCheck !== "noCheck" &&
              board[rowIndex][colIndex] === isKingInCheck;

            const showRank = isFlipped ? colIndex === 7 : colIndex === 0;
            const showFile = isFlipped ? rowIndex === 0 : rowIndex === 7;

            const isLastToSquare =
              lastMove?.toRow === rowIndex && lastMove?.toCol === colIndex;

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`relative h-full w-full flex items-center justify-center transition-colors duration-75 ${
                  isLastToSquare ? "z-30" : ""
                } ${isLight ? boardTheme.light : boardTheme.dark}`}
                onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                onDragOver={handleDragOver}
                onClick={() => handleSquareClick(rowIndex, colIndex)}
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

                <ChessPiece
                  movingPiece={movingPiece}
                  type={piece}
                  currentPlayer={currentPlayer}
                  lastMove={lastMove}
                  position={{ row: rowIndex, col: colIndex }}
                  highlight={
                    !!selectedPiece &&
                    isValidMove(
                      selectedPiece.row,
                      selectedPiece.col,
                      rowIndex,
                      colIndex
                    )
                  }
                  setSelectedPiece={setSelectedPiece}
                />
              </div>
            );
          })
        )}
    </div>
  );
}
