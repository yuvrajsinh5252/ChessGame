import { UserStats } from "@prisma/client";
import { Check, Crown, Flame, Lock, Star, Trophy } from "lucide-react";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
  unlocked: boolean;
}

export const achievements: Achievement[] = [
  {
    id: "first_win",
    name: "First Victory",
    description: "Win your first chess game",
    tier: "bronze",
    unlocked: false,
  },
  {
    id: "checkmate_master",
    name: "Checkmate Master",
    description: "Win 10 games",
    tier: "silver",
    unlocked: false,
  },
  {
    id: "grandmaster",
    name: "Grandmaster",
    description: "Achieve 2000+ rating",
    tier: "platinum",
    unlocked: false,
  },
  {
    id: "streak_master",
    name: "Winning Streak",
    description: "Win 5 games in a row",
    tier: "gold",
    unlocked: false,
  },
];

const ICONS = {
  first_win: Trophy,
  checkmate_master: Crown,
  grandmaster: Star,
  streak_master: Flame,
} as const;

const TIER_STYLES: Record<Achievement["tier"], string> = {
  bronze: "border-[#9B6A44]/40 text-[#9B6A44] dark:text-[#CFA077]",
  silver: "border-ink-3/40 text-ink-2",
  gold: "border-ochre/45 text-ochre",
  platinum: "border-brand/45 text-brand",
};

export function AchievementsList({ userProfile }: { userProfile: UserStats }) {
  const unlockedAchievements = achievements.map((achievement) => ({
    ...achievement,
    unlocked:
      (achievement.id === "first_win" && userProfile.wins > 0) ||
      (achievement.id === "checkmate_master" && userProfile.wins >= 10) ||
      (achievement.id === "grandmaster" && userProfile.rating >= 2000) ||
      (achievement.id === "streak_master" && userProfile.winStreak >= 5),
  }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
      {unlockedAchievements.map((achievement) => {
        const Icon =
          ICONS[achievement.id as keyof typeof ICONS] ?? Trophy;
        return (
          <div
            key={achievement.id}
            className={`flex flex-col gap-2.5 border-t border-border/80 pt-4 transition-opacity ${
              achievement.unlocked ? "opacity-100" : "opacity-55"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <Icon
                className={`h-4 w-4 ${
                  achievement.unlocked
                    ? TIER_STYLES[achievement.tier].split(" ").slice(1).join(" ")
                    : "text-ink-3"
                }`}
                strokeWidth={1.75}
              />
              {achievement.unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-sage">
                  <Check className="h-3 w-3" strokeWidth={2} />
                  Earned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-ink-3">
                  <Lock className="h-3 w-3" strokeWidth={1.75} />
                  Locked
                </span>
              )}
            </div>

            <div className="space-y-0.5">
              <h3 className="font-medium text-sm text-foreground">
                {achievement.name}
              </h3>
              <p className="text-xs text-ink-2 leading-relaxed">
                {achievement.description}
              </p>
            </div>

            <span
              className={`text-xs capitalize ${
                achievement.unlocked
                  ? TIER_STYLES[achievement.tier].split(" ").slice(1).join(" ")
                  : "text-ink-3"
              }`}
            >
              {achievement.tier} tier
            </span>
          </div>
        );
      })}
    </div>
  );
}
