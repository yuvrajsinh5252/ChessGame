import { useChessStore } from "@/store/useChessStore";
import { useThemeStore } from "@/store/useThemeStore";
import { Piece } from "@/types/chess";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

export function ChessPiece({
  type,
  position,
  lastMove,
  currentPlayer,
  highlight,
  setSelectedPiece,
}: Piece) {
  const { pieceTheme, boardTheme } = useThemeStore((state) => state);
  const { computer } = useChessStore((state) => state);

  const isLastFrom =
    lastMove?.fromRow === position.row && lastMove?.fromCol === position.col;
  const isLastTo =
    lastMove?.toRow === position.row && lastMove?.toCol === position.col;

  const moveKey =
    isLastTo && lastMove
      ? `${lastMove.fromRow}-${lastMove.fromCol}-${lastMove.toRow}-${lastMove.toCol}`
      : null;

  const pieceMotionRef = useRef<HTMLDivElement>(null);
  const animatedKeyRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    const el = pieceMotionRef.current;
    if (!el || !moveKey || !lastMove || !type) return;
    if (animatedKeyRef.current === moveKey) return;
    animatedKeyRef.current = moveKey;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const dx = (lastMove.fromCol - lastMove.toCol) * 100;
    const dy = (lastMove.fromRow - lastMove.toRow) * 100;
    if (dx === 0 && dy === 0) return;

    el.animate(
      [
        { transform: `translate3d(${dx}%, ${dy}%, 0)` },
        { transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: 210,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }
    );
  }, [moveKey, lastMove, type]);

  if (!type) {
    return (
      <div
        className={`group relative flex h-full w-full items-center justify-center ${
          highlight ? "cursor-pointer" : ""
        } ${isLastFrom ? boardTheme.lastMove : ""}`}
      >
        {highlight && (
          <span
            aria-hidden="true"
            className="h-[30%] w-[30%] rounded-full bg-black/28 transition-transform duration-150 group-hover:scale-115 group-hover:bg-black/40"
          />
        )}
      </div>
    );
  }

  const color = type === type.toUpperCase() ? "white" : "black";
  const pieceImage = `/${pieceTheme}/${color}/${type}.png`;

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (color === currentPlayer) {
      setSelectedPiece(position);
    }
    e.dataTransfer.setData("text/plain", `${position.row},${position.col}`);
  };

  return (
    <div
      className={`relative flex h-full w-full cursor-pointer items-center justify-center transition-colors duration-100 ${
        highlight
          ? "bg-[#E05252]/32 hover:bg-[#E05252]/45 ring-[4px] max-sm:ring-[3px] ring-inset ring-[#E05252]/85"
          : isLastFrom || isLastTo
          ? boardTheme.lastMove
          : ""
      }`}
      draggable
      onDragStart={handleDragStart}
    >
      <div
        ref={pieceMotionRef}
        className={`pointer-events-none flex h-full w-full items-center justify-center ${
          isLastTo ? "relative z-30" : ""
        }`}
      >
        <Image
          src={pieceImage}
          alt={`${color} ${type}`}
          width={96}
          height={96}
          className={`h-[84%] w-[84%] select-none object-contain transition-transform duration-100 ${
            computer === "white" ? "rotate-180" : ""
          }`}
        />
      </div>
    </div>
  );
}
