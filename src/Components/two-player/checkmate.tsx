"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import { useChessStore } from "@/store/useChessStore";
import { Button } from "../ui/button";
import JSConfetti from "js-confetti";
import { useEffect, useSyncExternalStore } from "react";

export const CheckMate = () => {
  const { isCheckMate } = useChessStore((state) => state);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (isCheckMate !== "noCheckMate") {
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
  }, [isCheckMate]);

  if (!isClient || isCheckMate === "noCheckMate") return null;

  const isDraw = isCheckMate === "draw" || isCheckMate === "stalemate";
  const resultLabel =
    isCheckMate === "black"
      ? "White wins"
      : isCheckMate === "draw"
      ? "Drawn game"
      : isCheckMate === "stalemate"
      ? "Stalemate"
      : "Black wins";
  const score = isDraw ? "½ – ½" : isCheckMate === "white" ? "0 – 1" : "1 – 0";

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[380px] text-center">
        <DialogHeader className="items-center text-center sm:text-center space-y-2">
          <p className="text-xs font-medium text-brand">
            Game over
          </p>
          <DialogTitle className="text-3xl">{resultLabel}</DialogTitle>
          <DialogDescription className="sr-only">
            Final score {score}
          </DialogDescription>
        </DialogHeader>

        <div className="my-2 rounded-md border border-border bg-surface-2/60 py-5">
          <p className="font-mono text-3xl font-medium tabular-nums tracking-[0.08em] text-foreground">
            {score}
          </p>
        </div>

        <Button
          variant="brand"
          size="lg"
          className="w-full"
          onClick={() => {
            localStorage.removeItem("chess-store");
            window.location.href = "/";
          }}
        >
          Back to Home
        </Button>
      </DialogContent>
    </Dialog>
  );
};
