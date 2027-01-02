import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MatchHistoryCard } from "@/Components/profile/match-history-card";
import { QuickStats } from "@/Components/profile/quickStats";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import Image from "next/image";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { AchievementsList } from "@/Components/profile/achievements";
import { LinkedAccounts } from "@/Components/profile/linked-accounts";
import { Button } from "@/Components/ui/button";
import type { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Player Profile",
  description:
    "View your chess statistics, achievements, match history, and rankings. Track your progress and compete with players worldwide.",
  image: "chess.png",
  path: "profile",
});

async function getUserProfile(playerId: string) {
  const userStats = await prisma.userStats.findUnique({
    where: { userId: playerId },
  });

  if (!userStats) {
    await prisma.userStats.create({
      data: {
        userId: playerId,
        wins: 0,
        losses: 0,
        draws: 0,
        gamesPlayed: 0,
        winStreak: 0,
      },
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: playerId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      userStats: true,
      accounts: {
        select: {
          provider: true,
        },
      },
    },
  });

  if (!user) return null;
  return user;
}

async function MatchHistory(userId: string) {
  return await prisma.gameHistory.findMany({
    where: {
      playerId: userId,
    },
  });
}

export default async function Page() {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <main className="min-h-svh pt-24 pb-16 flex items-center justify-center">
        <MaxWidthWrapper className="flex justify-center">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 text-center space-y-4">
            <h1 className="text-2xl font-semibold text-foreground">
              Sign in required
            </h1>
            <p className="text-sm text-ink-2">
              Please sign in to view your player profile and match history.
            </p>
            <Button asChild variant="brand" className="w-full">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </MaxWidthWrapper>
      </main>
    );
  }

  const userProfile = await getUserProfile(session.user.id);
  const matchHistory = await MatchHistory(session.user.id);

  if (!userProfile) {
    return (
      <main className="min-h-svh pt-24 pb-16 flex items-center justify-center">
        <p className="text-sm text-ink-2">User profile not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-svh pt-24 pb-16">
      <MaxWidthWrapper>
        {/* Header plaque */}
        <header className="reveal-item flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-border pb-8 mb-8">
          <div className="flex items-center gap-5 min-w-0">
            <Image
              src={userProfile.image || "/logo2.png"}
              alt={userProfile.name || "User Avatar"}
              width={88}
              height={88}
              className="h-20 w-20 sm:h-[88px] sm:w-[88px] shrink-0 rounded-full border border-border object-cover"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-3">
                Player profile
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground truncate">
                {userProfile.name}
              </h1>
              <p className="mt-0.5 text-sm text-ink-2 truncate">
                {userProfile.email}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-baseline sm:items-end justify-between shrink-0">
            <span className="text-xs font-medium text-ink-3">
              Elo rating
            </span>
            <span className="font-mono text-3xl font-medium tabular-nums text-brand">
              {userProfile.userStats?.rating || 1200}
            </span>
          </div>
        </header>

        <QuickStats userProfile={userProfile.userStats!} />

        <div className="space-y-12">
          <LinkedAccounts
            connectedProviders={userProfile.accounts.map((a) => a.provider)}
          />
          <MatchHistoryCard matchHistory={matchHistory} />

          <section className="border-t border-border/80 pt-8">
            <div className="flex items-center gap-2 mb-5">
              <Trophy className="h-4 w-4 text-ochre" strokeWidth={1.75} />
              <h2 className="text-lg font-semibold text-foreground">
                Achievements
              </h2>
            </div>
            <AchievementsList userProfile={userProfile.userStats!} />
          </section>
        </div>
      </MaxWidthWrapper>
    </main>
  );
}
