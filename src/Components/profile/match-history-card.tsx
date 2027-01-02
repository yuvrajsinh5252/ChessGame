"use client";

import { Trophy, MinusCircle, XCircle, Calendar, ArrowUpRight } from "lucide-react";
import { gameHistory } from "@prisma/client";
import { useEffect, useState } from "react";
import { getUser } from "@/lib/actions/friends/user.actions";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export function MatchHistoryCard({
  matchHistory,
}: {
  matchHistory: gameHistory[];
}) {
  const [opponentNames, setOpponentNames] = useState<{ [key: string]: string }>(
    {}
  );

  useEffect(() => {
    const fetchOpponentNames = async () => {
      const names: { [key: string]: string } = {};
      for (const match of matchHistory) {
        try {
          const response = await getUser(match.opponentId);
          names[match.opponentId] = response?.name || "Unknown Player";
        } catch (error) {
          console.error("Error fetching opponent name:", error);
          names[match.opponentId] = "Unknown Player";
        }
      }
      setOpponentNames(names);
    };

    fetchOpponentNames();
  }, [matchHistory]);

  return (
    <section className="border-t border-border/80 pt-8">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-ink-2" strokeWidth={1.75} />
          <h2 className="text-lg font-semibold text-foreground">
            Match history
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-ink-3">
          {matchHistory.length} {matchHistory.length === 1 ? "game" : "games"}
        </span>
      </div>

      <div className="overflow-y-auto max-h-96 no-scrollbar divide-y divide-border/80">
        {matchHistory.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Trophy className="h-8 w-8 mx-auto text-ink-3 opacity-50" strokeWidth={1.5} />
            <p className="text-sm font-medium text-foreground">
              No matches played yet
            </p>
            <p className="text-xs text-ink-2">
              Finish an online match to log it here.
            </p>
          </div>
        ) : (
          matchHistory.map((match) => {
            const isDraw = match.result === "draw";
            const isWin = match.result === match.playerColor;
            return (
              <Link
                href={`/profile/${match.opponentId}`}
                key={match.id}
                className="group flex items-center justify-between gap-4 py-3.5 px-2 -mx-2 rounded-md transition-colors hover:bg-surface-2/60"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`h-7 w-1 shrink-0 rounded-full ${
                      isWin ? "bg-sage" : isDraw ? "bg-ochre" : "bg-brand"
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground truncate">
                        vs {opponentNames[match.opponentId] || "Loading..."}
                      </p>
                      <span
                        className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[11px] font-medium capitalize ${
                          isWin
                            ? "border-sage/35 bg-sage/10 text-sage"
                            : isDraw
                            ? "border-ochre/35 bg-ochre/10 text-ochre"
                            : "border-brand/35 bg-brand/10 text-brand"
                        }`}
                      >
                        {match.result}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-3 font-mono">
                      <span>as {match.playerColor}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatDistanceToNow(new Date(match.createdAt))} ago
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {match.result === "win" && (
                    <Trophy className="h-4 w-4 text-sage" strokeWidth={1.75} />
                  )}
                  {match.result === "loss" && (
                    <XCircle className="h-4 w-4 text-brand" strokeWidth={1.75} />
                  )}
                  {isDraw && (
                    <MinusCircle className="h-4 w-4 text-ochre" strokeWidth={1.75} />
                  )}
                  <ArrowUpRight className="h-3.5 w-3.5 text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={1.75} />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
