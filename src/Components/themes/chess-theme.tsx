"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { Palette } from "lucide-react";
import { useThemeStore, type pieceThemes } from "@/store/useThemeStore";
import {
  blueWhiteBoardTheme,
  defaultBoardTheme,
  greenWhiteBoardTheme,
  originalDefaultBoardTheme,
  woodBoardTheme,
} from "@/utils/boardThemes/board-themes";
import { Button } from "../ui/button";

const BOARD_OPTIONS = [
  { value: "original-default", label: "Default gray", light: "#d1d5db", dark: "#6b7280", theme: originalDefaultBoardTheme },
  { value: "default", label: "Stone & graphite", light: "#E8E4DF", dark: "#736A67", theme: defaultBoardTheme },
  { value: "green-white", label: "Club green", light: "#EEEBD9", dark: "#4F6F52", theme: greenWhiteBoardTheme },
  { value: "blue-white", label: "Steel blue", light: "#E2E6EC", dark: "#516880", theme: blueWhiteBoardTheme },
  { value: "wood", label: "Walnut & maple", light: "#DEC7A4", dark: "#855436", theme: woodBoardTheme },
] as const;

const PIECE_OPTIONS = [
  { value: "default", label: "Tournament" },
  { value: "classic", label: "Classic line" },
  { value: "crownforge", label: "Crownforge" },
] as const;

export function ChessTheme() {
  const { setPieceTheme, pieceTheme, boardTheme, setBoardTheme } =
    useThemeStore((state) => state);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Board and piece themes"
          title="Board & piece theme"
          className="h-10 w-10 text-ink-2 hover:text-foreground"
        >
          <Palette className="h-[21px] w-[21px]" strokeWidth={1.75} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 p-1.5">
        <DropdownMenuLabel className="text-xs font-medium text-ink-3 px-2 py-1.5">
          Piece set
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={pieceTheme}
          onValueChange={(value) => setPieceTheme(value as pieceThemes)}
        >
          {PIECE_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem
              key={opt.value}
              value={opt.value}
              className="cursor-pointer py-2 text-sm"
            >
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-xs font-medium text-ink-3 px-2 py-1.5">
          Board surface
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={boardTheme.name}
          onValueChange={(value) => {
            const found = BOARD_OPTIONS.find((o) => o.value === value);
            if (found) setBoardTheme(found.theme);
          }}
        >
          {BOARD_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem
              key={opt.value}
              value={opt.value}
              className="cursor-pointer py-2 text-sm"
            >
              <span className="flex w-full items-center justify-between gap-3">
                <span>{opt.label}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-4 w-7 overflow-hidden rounded-[2px] border border-border"
                >
                  <span
                    className="h-full w-1/2"
                    style={{ backgroundColor: opt.light }}
                  />
                  <span
                    className="h-full w-1/2"
                    style={{ backgroundColor: opt.dark }}
                  />
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
