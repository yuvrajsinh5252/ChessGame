import Link from "next/link";
import type { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";
import { GameModeCard } from "@/Components/common/gameCard";
import { ShowcaseBoard } from "@/Components/home/ShowcaseBoard";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";

export const metadata: Metadata = generatePageSEO({
  title: "Chess Game",
  description:
    "Play chess online with friends or global players, challenge the computer across 5 levels, or play locally on one board.",
  image: "chess.png",
  path: "",
});

const MODES = [
  {
    href: "/online-multiplayer",
    title: "Online match",
    description: "Play a friend or find someone online.",
    icon: "online" as const,
    featured: true,
  },
  {
    href: "/computer",
    title: "Play computer",
    description: "Play Stockfish across five levels.",
    icon: "ai" as const,
  },
  {
    href: "/two-player",
    title: "Local match",
    description: "Two players on one screen.",
    icon: "local" as const,
  },
];

export default function Page() {
  return (
    <div className="min-h-svh pt-[76px] flex flex-col">
      <main className="flex-1 flex items-center py-8 sm:py-12 lg:py-10">
        <MaxWidthWrapper className="w-full">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Play-first column */}
            <div className="min-w-0 lg:col-span-5 space-y-7">
              <h1
                className="reveal-item text-[2.5rem] sm:text-[3.25rem] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground"
                style={{ ["--i" as string]: 0 }}
              >
                Play chess
              </h1>

              {/* Open mode list — no divider lines, large icons */}
              <div
                className="reveal-item space-y-3"
                style={{ ["--i" as string]: 1 }}
              >
                {MODES.map((mode) => (
                  <GameModeCard key={mode.href} {...mode} />
                ))}
              </div>
            </div>

            {/* Interactive sliding chess showcase */}
            <div className="reveal-board min-w-0 lg:col-span-7">
              <ShowcaseBoard />
            </div>
          </div>
        </MaxWidthWrapper>
      </main>

      {/* Minimal footer */}
      <footer className="py-6">
        <MaxWidthWrapper>
          <nav
            aria-label="Legal"
            className="flex items-center justify-center gap-6 text-sm text-ink-3"
          >
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms of Service
            </Link>
          </nav>
        </MaxWidthWrapper>
      </footer>
    </div>
  );
}
