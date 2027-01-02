"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/Components/ui/button";
import { Link2, CheckCircle2 } from "lucide-react";

const PROVIDERS = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
] as const;

export function LinkedAccounts({
  connectedProviders,
}: {
  connectedProviders: string[];
}) {
  const connectedSet = new Set(connectedProviders);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-ink-2" strokeWidth={1.75} />
          <h2 className="text-lg font-semibold text-foreground">
            Connected accounts
          </h2>
        </div>
        <p className="text-sm text-ink-2">
          Link both GitHub and Google while signed in so you can access your
          account from either provider.
        </p>
      </div>
      <div className="divide-y divide-border/80 border-t border-b border-border/80 max-w-xl">
        {PROVIDERS.map(({ id, label }) => {
          const isConnected = connectedSet.has(id);
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <span className="text-sm font-medium text-foreground">
                {label}
              </span>
              {isConnected ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sage">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  Connected
                </span>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => signIn(id, { redirectTo: "/profile" })}
                >
                  Connect {label}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
