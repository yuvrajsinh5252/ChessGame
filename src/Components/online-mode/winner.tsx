"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import useOnlineChessStore from "@/store/useOnlineChessStore";
import { deleteGame } from "@/lib/actions/game/helper";
import { useEffect, useSyncExternalStore } from "react";
import JSConfetti from "js-confetti";
import { Button } from "../ui/button";

export const Winner = () => {
  const { gameState, players } = useOnlineChessStore((state) => state);
  const winner = gameState?.winner;

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (winner !== "none") {
      const timeout = setTimeout(() => {
        const confetti = new JSConfetti();
        confetti.addConfetti({
          confettiColors: ["#F2F2F3", "#A8A8AE", "#C9A85C", "#6BB590", "#525257"],
          confettiRadius: 5,
          confettiNumber: 36,
        });
      }, 450);
      return () => clearTimeout(timeout);
    }
  }, [winner]);

  if (!isClient || winner === "none") return null;

  const isDraw = winner === "draw" || winner === "stalemate";
  const resultLabel =
    gameState?.status === "resigned"
      ? `${winner === "white" ? "White" : "Black"} wins by resignation`
      : winner === "white"
      ? "White wins"
      : winner === "draw"
      ? "Drawn game"
      : winner === "stalemate"
      ? "Stalemate"
      : "Black wins";
  const score = isDraw ? "½ – ½" : winner === "white" ? "1 – 0" : "0 – 1";

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[380px] text-center">
        <DialogHeader className="items-center text-center sm:text-center space-y-2">
          <DialogTitle className="text-3xl">{resultLabel}</DialogTitle>
          <DialogDescription className="sr-only">
            Final score {score}
          </DialogDescription>
        </DialogHeader>

        <div className="py-3">
          <p className="font-mono text-3xl font-medium tabular-nums tracking-[0.08em] text-foreground">
            {score}
          </p>
        </div>

        <Button
          variant="brand"
          size="lg"
          className="w-full"
          onClick={() => {
            if (players[0]?.gameId) deleteGame(players[0].gameId);
            window.location.href = "/";
          }}
        >
          Back to home
        </Button>
      </DialogContent>
    </Dialog>
  );
};
