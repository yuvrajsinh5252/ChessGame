"use client";

import { ArrowLeft, Redo2, RotateCcw, Undo2 } from "lucide-react";
import Link from "next/link";
import { useChessStore } from "@/store/useChessStore";
import { clearObjectStore } from "@/lib/indexdb/clear";
import { Button } from "../ui/button";

export function Controls() {
  const { refetchStore, undoMove, redoMove } = useChessStore();

  return (
    <div
      role="toolbar"
      aria-label="Game controls"
      className="flex w-full items-center justify-between gap-2 pt-2 border-t border-border/60"
    >
      <Button asChild variant="ghost" size="sm" className="text-ink-2 hover:text-foreground">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span className="max-sm:hidden">Home</span>
        </Link>
      </Button>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={undoMove}
          aria-label="Undo move"
          className="text-ink-2 hover:text-foreground"
        >
          <Undo2 className="h-4 w-4" strokeWidth={1.75} />
          <span className="max-sm:hidden">Undo</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={redoMove}
          aria-label="Redo move"
          className="text-ink-2 hover:text-foreground"
        >
          <Redo2 className="h-4 w-4" strokeWidth={1.75} />
          <span className="max-sm:hidden">Redo</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Reset board"
          className="text-ink-2 hover:text-foreground"
          onClick={() => {
            clearObjectStore();
            localStorage.removeItem("chess-store");
            refetchStore();
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="max-sm:hidden">Reset</span>
        </Button>
      </div>
    </div>
  );
}
