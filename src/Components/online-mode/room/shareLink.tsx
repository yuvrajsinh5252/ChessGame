"use client";

import { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/Components/ui/button";

export function ShareLink({
  roomid,
  onDelete,
}: {
  roomid: string;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(roomid);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-2.5 text-left">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-sage">
          Room ready
        </span>
        <span className="text-xs text-ink-3">
          Waiting for opponent
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
        <code className="truncate font-mono text-sm font-medium text-foreground">
          {roomid}
        </code>
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleCopy}
            aria-label={copied ? "Room ID copied" : "Copy room ID"}
          >
            {copied ? (
              <Check className="h-4 w-4 text-sage" strokeWidth={1.75} />
            ) : (
              <Copy className="h-4 w-4 text-ink-2" strokeWidth={1.75} />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-brand hover:text-brand-hover"
            onClick={onDelete}
            aria-label="Delete room"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </div>
      </div>
      <p className="text-xs text-ink-2">
        Share this room ID with your opponent to begin immediately.
      </p>
    </div>
  );
}
