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
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <Link2 className="w-5 h-5 mr-2 text-blue-500" />
        Connected Accounts
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Link both GitHub and Google while signed in so you can sign in with
        either provider securely.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        {PROVIDERS.map(({ id, label }) => {
          const isConnected = connectedSet.has(id);
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-4 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 flex-1"
            >
              <span className="font-medium text-gray-800 dark:text-gray-100">
                {label}
              </span>
              {isConnected ? (
                <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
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
    </div>
  );
}
