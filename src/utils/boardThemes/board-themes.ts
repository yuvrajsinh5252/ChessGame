import { boardThemes } from "@/store/useThemeStore";

export const defaultBoardTheme: boardThemes = {
  name: "default",
  light: "bg-[#E8E4DF]",
  dark: "bg-[#736A67]",
  selected: "bg-[#BFA35E]/65",
  highlight: "#BFA35E",
  lastMove: "bg-[#BFA35E]/32",
};

export const greenWhiteBoardTheme: boardThemes = {
  name: "green-white",
  light: "bg-[#EEEBD9]",
  dark: "bg-[#4F6F52]",
  selected: "bg-[#C9AE53]/85",
  highlight: "#355C46",
  lastMove: "bg-[#C9AE53]/45",
};

export const blueWhiteBoardTheme: boardThemes = {
  name: "blue-white",
  light: "bg-[#E2E6EC]",
  dark: "bg-[#516880]",
  selected: "bg-[#8FA9C4]/90",
  highlight: "#3D5570",
  lastMove: "bg-[#8FA9C4]/45",
};

export const woodBoardTheme: boardThemes = {
  name: "wood",
  light: "bg-[#DEC7A4]",
  dark: "bg-[#855436]",
  selected: "bg-[#C77D43]/85",
  highlight: "#8C4A22",
  lastMove: "bg-[#C99B5E]/50",
};

export const originalDefaultBoardTheme: boardThemes = {
  name: "original-default",
  light: "bg-gray-300",
  dark: "bg-gray-500",
  selected: "bg-blue-500/70",
  highlight: "#ffce9e",
  lastMove: "bg-blue-400/50",
};
