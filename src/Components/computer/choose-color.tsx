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

const LEVEL_LABELS: Record<number, string> = {
  1: "Casual",
  2: "Club",
  3: "Tactical",
  4: "Expert",
  5: "Master",
};

export function ChooseColor() {
  const {
    computer,
    updateComputer,
    computerMove,
    board,
    lastMove,
    kingCheckOrMoved,
    rookMoved,
    stockfishLevel,
    updateStockfishLevel,
  } = useChessStore((state) => state);
  if (computer) return null;

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader className="text-center sm:text-center">
          <p className="text-xs font-medium text-brand">
            New match
          </p>
          <DialogTitle className="text-2xl mt-1">
            Play the computer
          </DialogTitle>
          <DialogDescription>
            Choose difficulty and pick your side to begin.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-6">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-ink-3">
                Strength
              </h3>
              <span className="text-xs font-medium text-foreground">
                Level {stockfishLevel} · {LEVEL_LABELS[stockfishLevel] ?? "Club"}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((level) => {
                const active = stockfishLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateStockfishLevel(level)}
                    className={`h-11 rounded-md border font-mono text-sm font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                      active
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-border bg-background text-foreground hover:bg-surface-2 hover:border-ink-3"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-medium text-ink-3">
              Play as
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateComputer("black")}
                className="group flex flex-col items-center gap-2 rounded-md border border-border bg-background p-4 transition-[background-color,border-color,transform] duration-150 hover:border-brand hover:bg-surface-2 active:scale-[0.98] cursor-pointer"
              >
                <Image
                  src="/default/white/K.png"
                  alt="White King"
                  width={44}
                  height={44}
                  className="h-11 w-11 object-contain transition-transform duration-150 group-hover:scale-105"
                />
                <span className="text-sm font-medium text-foreground">
                  White
                </span>
                <span className="text-xs text-ink-3">
                  First move
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  updateComputer("white");
                  computerMove({
                    board,
                    color: "white",
                    lastMove,
                    rookMoved,
                    kingCheckOrMoved,
                    numberOfFullMoves: 1,
                    fiftyMoveRuleCounter: 0,
                  });
                }}
                className="group flex flex-col items-center gap-2 rounded-md border border-border bg-background p-4 transition-[background-color,border-color,transform] duration-150 hover:border-brand hover:bg-surface-2 active:scale-[0.98] cursor-pointer"
              >
                <Image
                  src="/default/black/k.png"
                  alt="Black King"
                  width={44}
                  height={44}
                  className="h-11 w-11 object-contain transition-transform duration-150 group-hover:scale-105"
                />
                <span className="text-sm font-medium text-foreground">
                  Black
                </span>
                <span className="text-xs text-ink-3">
                  Second move
                </span>
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
