"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useThemeStore } from "@/store/useThemeStore";

interface PieceEntity {
  id: string;
  type: string; // Uppercase = white, lowercase = black
  row: number;
  col: number;
  captured: boolean;
}

interface StudyMove {
  san: string;
  from: [number, number];
  to: [number, number];
  checkSquare?: [number, number];
  isMate?: boolean;
  castle?: { from: [number, number]; to: [number, number] };
}

interface TrapLine {
  id: string;
  name: string;
  result: string;
  startStep: number;
  moves: StudyMove[];
}

const TRAPS: TrapLine[] = [
  {
    id: "scholars",
    name: "Scholar's Mate",
    result: "1–0",
    startStep: 0,
    moves: [
      { san: "1. e4", from: [6, 4], to: [4, 4] },
      { san: "e5", from: [1, 4], to: [3, 4] },
      { san: "2. Bc4", from: [7, 5], to: [4, 2] },
      { san: "Nc6", from: [0, 1], to: [2, 2] },
      { san: "3. Qh5", from: [7, 3], to: [3, 7] },
      { san: "Nf6", from: [0, 6], to: [2, 5] },
      {
        san: "4. Qxf7#",
        from: [3, 7],
        to: [1, 5],
        checkSquare: [0, 4],
        isMate: true,
      },
    ],
  },
  {
    id: "fools",
    name: "Fool's Mate",
    result: "0–1",
    startStep: 0,
    moves: [
      { san: "1. f3", from: [6, 5], to: [5, 5] },
      { san: "e5", from: [1, 4], to: [3, 4] },
      { san: "2. g4", from: [6, 6], to: [4, 6] },
      {
        san: "Qh4#",
        from: [0, 3],
        to: [4, 7],
        checkSquare: [7, 4],
        isMate: true,
      },
    ],
  },
  {
    id: "legal",
    name: "Legal's Mate",
    result: "1–0",
    startStep: 0,
    moves: [
      { san: "1. e4", from: [6, 4], to: [4, 4] },
      { san: "e5", from: [1, 4], to: [3, 4] },
      { san: "2. Nf3", from: [7, 6], to: [5, 5] },
      { san: "d6", from: [1, 3], to: [2, 3] },
      { san: "3. Bc4", from: [7, 5], to: [4, 2] },
      { san: "Bg4", from: [0, 2], to: [4, 6] },
      { san: "4. Nc3", from: [7, 1], to: [5, 2] },
      { san: "g6", from: [1, 6], to: [2, 6] },
      { san: "5. Nxe5", from: [5, 5], to: [3, 4] },
      { san: "Bxd1", from: [4, 6], to: [7, 3] },
      {
        san: "6. Bxf7+",
        from: [4, 2],
        to: [1, 5],
        checkSquare: [0, 4],
      },
      { san: "Ke7", from: [0, 4], to: [1, 4] },
      {
        san: "7. Nd5#",
        from: [5, 2],
        to: [3, 3],
        checkSquare: [1, 4],
        isMate: true,
      },
    ],
  },
];

const INITIAL_GRID: (string | null)[][] = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

function computePiecesAtStep(moves: StudyMove[], step: number): PieceEntity[] {
  const pieces: PieceEntity[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const t = INITIAL_GRID[r][c];
      if (t) {
        pieces.push({
          id: `${t}-${r}-${c}`,
          type: t,
          row: r,
          col: c,
          captured: false,
        });
      }
    }
  }

  for (let i = 0; i < step; i++) {
    const move = moves[i];
    const mover = pieces.find(
      (p) => !p.captured && p.row === move.from[0] && p.col === move.from[1]
    );
    const victim = pieces.find(
      (p) => !p.captured && p.row === move.to[0] && p.col === move.to[1]
    );
    if (victim && victim !== mover) {
      victim.captured = true;
    }
    if (mover) {
      mover.row = move.to[0];
      mover.col = move.to[1];
    }
    if (move.castle) {
      const rook = pieces.find(
        (p) =>
          !p.captured &&
          p.row === move.castle!.from[0] &&
          p.col === move.castle!.from[1]
      );
      if (rook) {
        rook.row = move.castle.to[0];
        rook.col = move.castle.to[1];
      }
    }
  }

  return pieces;
}

export function ShowcaseBoard() {
  const { boardTheme, pieceTheme } = useThemeStore((state) => state);
  const [trapId, setTrapId] = useState(TRAPS[0].id);
  const [step, setStep] = useState(TRAPS[0].startStep);
  const [playing, setPlaying] = useState(true);

  const trap = useMemo(
    () => TRAPS.find((t) => t.id === trapId) ?? TRAPS[0],
    [trapId]
  );

  const movesStripRef = useRef<HTMLDivElement | null>(null);
  const activeMoveRef = useRef<HTMLButtonElement | null>(null);

  const lastMove = step > 0 ? trap.moves[step - 1] : null;
  const isMate = Boolean(lastMove?.isMate);

  useEffect(() => {
    const strip = movesStripRef.current;
    const btn = activeMoveRef.current;
    if (!strip || !btn) return;
    const targetLeft =
      btn.offsetLeft - strip.clientWidth / 2 + btn.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [step, trapId]);

  useEffect(() => {
    if (!playing) return;
    // Pause longer on the final checkmate position, then rotate to the next trap
    const delay = isMate ? 3200 : step === 0 ? 900 : 1250;
    const timer = window.setTimeout(() => {
      if (step >= trap.moves.length) {
        const currentIndex = TRAPS.findIndex((t) => t.id === trap.id);
        const nextTrap = TRAPS[(currentIndex + 1) % TRAPS.length];
        setTrapId(nextTrap.id);
        setStep(nextTrap.startStep);
      } else {
        setStep((prev) => prev + 1);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, step, isMate, trap.id, trap.moves.length]);

  const pieces = useMemo(
    () => computePiecesAtStep(trap.moves, step),
    [trap.moves, step]
  );

  const selectTrap = (next: TrapLine) => {
    setTrapId(next.id);
    setStep(next.startStep);
    setPlaying(true);
  };

  return (
    <figure className="w-full max-w-[496px] min-w-0 mx-auto lg:ml-auto lg:mr-0 space-y-3">
      {/* Trap switcher floating cleanly above the board */}
      <div className="flex min-h-[28px] items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar min-w-0">
          {TRAPS.map((item) => {
            const active = item.id === trap.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTrap(item)}
                className={`relative shrink-0 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active ? "text-foreground" : "text-ink-3 hover:text-ink-2"
                }`}
              >
                {item.name}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-brand transition-all duration-200 ${
                    active ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>
        {isMate ? (
          <span
            key={`${trap.id}-mate`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-surface-2 px-2 py-0.5 text-xs font-medium text-foreground animate-fade-in"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#C03939]"
            />
            <span className="hidden sm:inline">Checkmate</span>
            <span className="sm:hidden">Mate</span>
            <span className="font-mono tabular-nums text-ink-2">
              {trap.result}
            </span>
          </span>
        ) : (
          <span
            key={trap.result}
            className="hidden sm:inline font-mono text-xs tabular-nums text-ink-3 shrink-0 animate-fade-in"
          >
            {trap.result}
          </span>
        )}
      </div>

      {/* 8x8 Board sitting directly on canvas */}
      <div
        className="relative aspect-square w-full overflow-hidden rounded-[6px] shadow-[0_26px_64px_-28px_rgba(0,0,0,0.72)]"
        role="img"
        aria-label={`Chess board animating ${trap.name} at move ${step} of ${trap.moves.length}`}
      >
        {/* Base squares */}
        <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
          {Array.from({ length: 64 }).map((_, index) => {
            const r = Math.floor(index / 8);
            const c = index % 8;
            const isLight = (r + c) % 2 === 0;
            const isLast =
              lastMove &&
              ((lastMove.from[0] === r && lastMove.from[1] === c) ||
                (lastMove.to[0] === r && lastMove.to[1] === c));
            const isCheck =
              lastMove?.checkSquare &&
              lastMove.checkSquare[0] === r &&
              lastMove.checkSquare[1] === c;

            return (
              <div
                key={`${r}-${c}`}
                className={`relative transition-colors duration-200 ${
                  isLight ? boardTheme.light : boardTheme.dark
                }`}
              >
                {isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-300 ${boardTheme.lastMove}`}
                  />
                )}
                {isCheck && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#C03939] transition-opacity duration-200"
                  />
                )}

                {c === 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-0.5 left-1 font-mono text-[9px] leading-none font-medium select-none ${
                      isCheck
                        ? "text-[#EEF1F5]"
                        : isLight
                        ? "text-[#141920]/55"
                        : "text-[#EEF1F5]/75"
                    }`}
                  >
                    {8 - r}
                  </span>
                )}
                {r === 7 && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0.5 right-1 font-mono text-[9px] leading-none font-medium select-none ${
                      isCheck
                        ? "text-[#EEF1F5]"
                        : isLight
                        ? "text-[#141920]/55"
                        : "text-[#EEF1F5]/75"
                    }`}
                  >
                    {String.fromCharCode(97 + c)}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Sliding pieces layer */}
        <div className="pointer-events-none absolute inset-0">
          {pieces.map((piece) => {
            const isWhite = piece.type === piece.type.toUpperCase();
            return (
              <div
                key={piece.id}
                style={{
                  width: "12.5%",
                  height: "12.5%",
                  transform: `translate3d(${piece.col * 100}%, ${piece.row * 100}%, 0) scale(${
                    piece.captured ? 0.65 : 1
                  })`,
                  opacity: piece.captured ? 0 : 1,
                }}
                className="showcase-piece absolute top-0 left-0 flex items-center justify-center"
              >
                <Image
                  src={`/${pieceTheme}/${isWhite ? "white" : "black"}/${piece.type}.png`}
                  alt=""
                  width={64}
                  height={64}
                  priority
                  className="h-[82%] w-[82%] select-none object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
                  draggable={false}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive notation & playback bar floating cleanly below */}
      <div className="flex min-w-0 items-center justify-between gap-2 pt-1">
        <div
          ref={movesStripRef}
          className="relative flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar py-0.5"
        >
          {trap.moves.map((move, idx) => {
            const active = step === idx + 1;
            return (
              <button
                key={`${trap.id}-${move.san}`}
                ref={active ? activeMoveRef : null}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(idx + 1);
                }}
                className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-xs tabular-nums transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-brand text-brand-foreground font-medium"
                    : "text-ink-3 hover:bg-surface-2/70 hover:text-foreground"
                }`}
              >
                {move.san}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-0.5 shrink-0 pl-2">
          <button
            type="button"
            aria-label="Previous move"
            onClick={() => {
              setPlaying(false);
              setStep((prev) => Math.max(0, prev - 1));
            }}
            className="flex h-7 w-7 items-center justify-center rounded-sm text-ink-3 transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause sequence" : "Play sequence"}
            aria-pressed={playing}
            onClick={() => setPlaying((prev) => !prev)}
            className="flex h-7 w-7 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-surface-2 cursor-pointer"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            aria-label="Next move"
            onClick={() => {
              setPlaying(false);
              setStep((prev) => (prev >= trap.moves.length ? 0 : prev + 1));
            }}
            className="flex h-7 w-7 items-center justify-center rounded-sm text-ink-3 transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </figure>
  );
}
