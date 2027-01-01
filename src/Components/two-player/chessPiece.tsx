import { useChessStore } from "@/store/useChessStore";
import { useThemeStore } from "@/store/useThemeStore";
import { Piece } from "@/types/chess";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function ChessPiece({
  type,
  position,
  lastMove,
  currentPlayer,
  highlight,
  setSelectedPiece,
  movingPiece,
}: Piece) {
  const { pieceTheme, boardTheme } = useThemeStore((state) => state);
  const { computer } = useChessStore((state) => state);

  const shouldMove =
    movingPiece?.fromRow === position.row &&
    movingPiece?.fromCol === position.col;
  const moveKey = shouldMove
    ? `${movingPiece.fromRow}-${movingPiece.fromCol}-${movingPiece.toRow}-${movingPiece.toCol}`
    : null;
  const [finishedMove, setFinishedMove] = useState<string | null>(null);
  const isMoving = !!moveKey && finishedMove !== moveKey;
  const pieceRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!moveKey) return;
    const timeout = setTimeout(() => setFinishedMove(moveKey), 300);
    return () => clearTimeout(timeout);
  }, [moveKey]);

  if (!type) {
    if (
      lastMove?.fromRow === position.row &&
      lastMove?.fromCol === position.col
    ) {
      return (
        <div
          className={`w-16 h-16 max-sm:h-10 max-sm:w-10 ${boardTheme.lastMove}`}
        />
      );
    }

    if (highlight) {
      return (
        <div className="w-6 h-6 max-sm:h-4 max-sm:w-4 rounded-full bg-black bg-opacity-30" />
      );
    } else {
      return null;
    }
  }

  const color = type === type.toUpperCase() ? "white" : "black";
  const pieceImage = `/${pieceTheme}/${color}/${type}.png`;

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (color === currentPlayer) {
      setSelectedPiece(position);
    }
    e.dataTransfer.setData("text/plain", `${position.row},${position.col}`);

    // draging image pops the slider out of the screen

    // if (imgRef.current) {
    //   const dragImage = imgRef.current.cloneNode(true) as HTMLImageElement;
    //   dragImage.style.width = "80px";
    //   dragImage.style.height = "80px";
    //   document.body.appendChild(dragImage);
    //   e.dataTransfer.setDragImage(dragImage, 48, 48);
    //   setTimeout(() => document.body.removeChild(dragImage), 0);
    // }
  };

  const translateX =
    lastMove?.toCol !== undefined ? (lastMove.toCol - position.col) * 100 : 0;
  const translateY =
    lastMove?.toRow !== undefined ? (lastMove.toRow - position.row) * 100 : 0;

  return (
    <div
      ref={pieceRef}
      className={`w-16 h-16 cursor-pointer max-sm:h-10 max-sm:w-10 ${
        highlight ? "bg-red-500/50" : ""
      } ${
        lastMove?.fromRow === position.row &&
        lastMove?.fromCol === position.col &&
        !isMoving
          ? ` ${boardTheme.lastMove} `
          : ""
      } ${
        lastMove?.toRow === position.row &&
        lastMove?.toCol === position.col &&
        !isMoving
          ? ` ${boardTheme.lastMove} `
          : ""
      }`}
      draggable
      onDragStart={handleDragStart}
      style={{
        transition:
          lastMove?.fromRow === position.row &&
          lastMove?.fromCol === position.col &&
          isMoving
            ? "transform 0.3s ease"
            : "none",
        transform:
          lastMove?.fromRow === position.row &&
          lastMove?.fromCol === position.col &&
          isMoving
            ? `translate(${translateX}%, ${translateY}%)`
            : "none",
      }}
    >
      <Image
        ref={imgRef}
        src={pieceImage}
        alt={`${color} ${type}`}
        width={64}
        height={64}
        className={`w-full h-full ${computer === "white" ? "rotate-180" : ""}`}
      />
    </div>
  );
}
