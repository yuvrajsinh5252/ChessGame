"use client";

import useStore from "@/lib/hooks/useStore";
import { useChessStore } from "@/store/useChessStore";
import { EliminatedPieces } from "../common/eliminated";
import { Bot } from "lucide-react";

export function WhitePlayer() {
  const store = useStore(useChessStore, (state) => state);
  const { eliminatedPieces, currentPlayer, computer } = store! || {
    eliminatedPieces: { white: [], black: [] },
    currentPlayer: "white",
  };

  if (!store) return null;
  const isTurn = currentPlayer === "white";

  return (
    <div
      className={`flex h-11 w-full items-center justify-between gap-3 rounded-md px-3.5 transition-all duration-200 ${
        isTurn
          ? "bg-white text-foreground shadow-[0_2px_10px_rgba(28,28,30,0.08)] ring-1 ring-border dark:bg-[#36363A] dark:ring-white/15 dark:shadow-none"
          : "bg-[#DEDEDC]/80 text-ink-3 dark:bg-[#161618]/70"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 rounded-full bg-[#EEF1F5] ring-1 transition-all duration-200 ${
            isTurn ? "ring-[#141920]/25" : "ring-ink-3/30 opacity-75"
          }`}
        />
        <span
          className={`text-sm truncate transition-colors ${
            isTurn ? "font-semibold" : "font-medium"
          }`}
        >
          White
        </span>
        {computer === "white" && (
          <Bot
            className="h-3.5 w-3.5 opacity-75 shrink-0"
            strokeWidth={1.75}
            aria-label="Computer opponent"
          />
        )}
      </div>
      <EliminatedPieces
        playerColour="white"
        eliminatedPieces={eliminatedPieces}
      />
    </div>
  );
}
