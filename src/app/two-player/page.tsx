import { BlackPlayer } from "@/Components/two-player/blackPlayer";
import { CheckMate } from "@/Components/two-player/checkmate";
import { ChoosePiece } from "@/Components/two-player/choose-piece";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import { WhitePlayer } from "@/Components/two-player/whitePlayer";
import ChessBoard from "@/Components/two-player/chessboard";
import { Controls } from "@/Components/two-player/controls";
import type { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Two Player Chess Game",
  description:
    "Play chess locally against a friend on the same device. Perfect for in-person matches, practice games, and learning chess together. No internet required for a classic chess experience.",
  image: "2Player.png",
  path: "two-player",
});

export default function Home() {
  return (
    <main className="h-svh pt-[76px] flex items-center justify-center overflow-hidden">
      <MaxWidthWrapper className="flex flex-col items-center py-4">
        <div className="reveal-board flex flex-col items-center gap-3 w-[min(92vw,calc(100svh-19.5rem))] max-w-[560px]">
          <ChoosePiece />
          <CheckMate />
          <BlackPlayer />
          <ChessBoard />
          <WhitePlayer />
          <div className="w-full pt-0.5">
            <Controls />
          </div>
        </div>
      </MaxWidthWrapper>
    </main>
  );
}
