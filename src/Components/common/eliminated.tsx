import { useThemeStore } from "@/store/useThemeStore";
import Image from "next/image";

export function EliminatedPieces({
  eliminatedPieces,
  playerColour,
}: {
  eliminatedPieces: { white: string[]; black: string[] };
  playerColour: "white" | "black" | null;
}) {
  const { pieceTheme } = useThemeStore((state) => state);
  const data =
    playerColour === "black" ? eliminatedPieces.black : eliminatedPieces.white;

  if (!eliminatedPieces || data.length === 0) {
    return null;
  }

  const grouped = Object.entries(
    data.reduce((acc, piece) => {
      if (piece) {
        acc[piece] = (acc[piece] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  );

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
      {grouped.map(([piece, count]) => (
        <div key={piece} className="relative flex items-center">
          <Image
            src={`/${pieceTheme}/${playerColour}/${piece}.png`}
            alt={piece}
            width={20}
            height={20}
            className="h-5 w-5 object-contain opacity-90"
          />
          {count > 1 && (
            <span className="ml-0.5 font-mono text-[10px] font-medium tabular-nums text-ink-3">
              ×{count}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
