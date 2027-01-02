"use client";

import { useChessStore } from "@/store/useChessStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import Image from "next/image";
import { useThemeStore } from "@/store/useThemeStore";

export const ChoosePiece = () => {
  const { pieceTheme } = useThemeStore((state) => state);
  const { currentPlayer, canPromotePawn, promotePawn, computer } =
    useChessStore((state) => state);

  if (currentPlayer === computer) return null;
  if (!canPromotePawn) return null;

  const pieces = [
    { key: "Q", name: "Queen" },
    { key: "R", name: "Rook" },
    { key: "B", name: "Bishop" },
    { key: "N", name: "Knight" },
  ];

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[340px]">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-2xl">Pawn Promotion</DialogTitle>
          <DialogDescription>
            Choose a piece to promote your pawn.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 pt-1">
          {pieces.map(({ key, name }) => (
            <button
              key={key}
              type="button"
              className="group flex flex-col items-center gap-2 rounded-md border border-border bg-background p-4 transition-[background-color,border-color,transform] duration-150 hover:border-brand hover:bg-surface-2 active:scale-[0.98] cursor-pointer"
              onClick={() => {
                promotePawn(canPromotePawn.row, canPromotePawn.col, key);
              }}
            >
              <Image
                src={`/${pieceTheme}/${
                  currentPlayer === "white" ? "white" : "black"
                }/${key}.png`}
                alt={name}
                width={48}
                height={48}
                className="h-12 w-12 object-contain transition-transform duration-150 group-hover:scale-105"
              />
              <span className="text-sm font-medium text-foreground">
                {name}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
