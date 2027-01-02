import { ChooseColor } from "@/Components/computer/choose-color";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import { BlackPlayer } from "@/Components/two-player/blackPlayer";
import { CheckMate } from "@/Components/two-player/checkmate";
import ChessBoard from "@/Components/two-player/chessboard";
import { ChoosePiece } from "@/Components/two-player/choose-piece";
import { Controls } from "@/Components/two-player/controls";
import { WhitePlayer } from "@/Components/two-player/whitePlayer";
import type { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Play Chess Against AI",
  description:
    "Challenge yourself against intelligent AI opponents! Play chess against computer with multiple difficulty levels. Perfect for practicing chess strategies, tactics, and improving your game.",
  image: "computer.png",
  path: "computer",
});

export default function Page() {
  return (
    <main className="h-svh pt-[76px] flex items-center justify-center overflow-hidden">
      <MaxWidthWrapper className="flex flex-col items-center py-4">
        <div className="reveal-board flex flex-col items-center gap-3 w-[min(92vw,calc(100svh-19.5rem))] max-w-[560px]">
          <ChooseColor />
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
