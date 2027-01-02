"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import useOnlineChessStore from "@/store/useOnlineChessStore";
import { serverPawnPromote } from "@/lib/actions/game/helper";
import Image from "next/image";
import { useThemeStore } from "@/store/useThemeStore";

const PROMO_PIECES = [
  { key: "Q", name: "Queen" },
  { key: "R", name: "Rook" },
  { key: "B", name: "Bishop" },
  { key: "N", name: "Knight" },
] as const;

export const Promote = ({
  roomId,
  playerColor,
}: {
  roomId: string;
  playerColor: string;
}) => {
  const { gameState, promotePawn } = useOnlineChessStore((state) => state);
  const { currentPlayer, canPromotePawn } = gameState;
  const { pieceTheme } = useThemeStore((state) => state);

  if (!canPromotePawn || playerColor !== gameState.currentPlayer) return null;

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[340px]">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-2xl">Pawn promotion</DialogTitle>
          <DialogDescription>
            Choose a piece to promote your pawn.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 pt-1">
          {PROMO_PIECES.map(({ key, name }) => {
            const pieceImage =
              currentPlayer === "black" ? key.toLowerCase() : key;
            return (
              <button
                key={key}
                type="button"
                className="group flex flex-col items-center gap-2 rounded-md border border-border bg-background p-4 transition-[background-color,border-color,transform] duration-150 hover:border-brand hover:bg-surface-2 active:scale-[0.98] cursor-pointer"
                onClick={async () => {
                  promotePawn(canPromotePawn.row, canPromotePawn.col, key);
                  serverPawnPromote(roomId, {
                    row: canPromotePawn.row,
                    col: canPromotePawn.col,
                    piece: key,
                  });
                }}
              >
                <Image
                  src={`/${pieceTheme}/${currentPlayer}/${pieceImage}.png`}
                  alt={name}
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain transition-transform duration-150 group-hover:scale-105"
                />
                <span className="text-sm font-medium text-foreground">
                  {name}
                </span>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};
