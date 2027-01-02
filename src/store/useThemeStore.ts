import { originalDefaultBoardTheme } from "@/utils/boardThemes/board-themes";
import { create } from "zustand";

export type pieceThemes = "default" | "classic" | "crownforge";
export type boardThemes = {
  name:
    | "default"
    | "wood"
    | "marble"
    | "blue-white"
    | "green-white"
    | "original-default";
  light: string;
  dark: string;
  selected: string;
  highlight: string;
  lastMove: string;
};

interface ThemeStore {
  boardTheme: boardThemes;
  pieceTheme: pieceThemes;
  setBoardTheme: (theme: boardThemes) => void;
  setPieceTheme: (theme: pieceThemes) => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  boardTheme: originalDefaultBoardTheme,
  pieceTheme: "default",
  setBoardTheme: (theme) => set({ boardTheme: theme }),
  setPieceTheme: (theme) => set({ pieceTheme: theme }),
}));
