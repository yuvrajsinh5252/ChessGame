import { UserStats } from "@prisma/client";

export async function QuickStats({ userProfile }: { userProfile: UserStats }) {
  const gamesPlayed = userProfile?.gamesPlayed || 0;
  const wins = userProfile?.wins || 0;
  const losses = userProfile?.losses || 0;
  const winRate =
    gamesPlayed > 0 ? ((wins / gamesPlayed) * 100).toFixed(1) + "%" : "0%";

  const stats = [
    { label: "Games played", value: gamesPlayed, tone: "text-foreground" },
    { label: "Wins", value: wins, tone: "text-sage" },
    { label: "Losses", value: losses, tone: "text-destructive" },
    { label: "Win rate", value: winRate, tone: "text-foreground" },
  ];

  return (
    <dl className="reveal-item grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-8 pb-8 mb-8 border-b border-border/80">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className="text-xs font-medium text-ink-3">{stat.label}</dt>
          <dd
            className={`mt-1 text-3xl font-semibold tabular-nums ${stat.tone}`}
          >
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
