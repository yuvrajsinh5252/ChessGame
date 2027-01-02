"use client";

import { useChessStore } from "@/store/useChessStore";
import { ArrowRight, Bot, Globe, Users } from "lucide-react";
import Link from "next/link";

export type GameModeIcon = "local" | "online" | "ai";

interface GameModeCardProps {
  href: string;
  title: string;
  description: string;
  icon: GameModeIcon;
  featured?: boolean;
}

const ICONS = {
  local: Users,
  online: Globe,
  ai: Bot,
} as const;

export function GameModeCard({
  href,
  title,
  description,
  icon,
  featured = false,
}: GameModeCardProps) {
  const { updateComputer, refetchStore } = useChessStore((state) => state);
  const Icon = ICONS[icon];

  return (
    <Link
      href={href}
      onClick={() => {
        if (href === "/two-player") {
          updateComputer(null);
        } else if (href === "/computer") {
          refetchStore();
        }
      }}
      className="mode-row group flex items-center justify-between gap-5 -mx-4 px-4 py-5 rounded-lg hover:bg-surface-2/65"
    >
      <div className="flex items-center gap-5 min-w-0">
        <Icon
          className={`h-10 w-10 shrink-0 transition-all duration-200 group-hover:scale-105 ${
            featured
              ? "text-brand"
              : "text-ink-2 group-hover:text-brand"
          }`}
          strokeWidth={1.5}
        />

        <div className="min-w-0 space-y-1">
          <h2 className="text-[19px] font-semibold text-foreground tracking-[-0.015em] leading-tight">
            {title}
          </h2>
          <p className="text-[15px] text-ink-2 leading-snug">{description}</p>
        </div>
      </div>

      <ArrowRight
        className={`h-5 w-5 shrink-0 transition-all duration-200 group-hover:translate-x-1 ${
          featured
            ? "text-brand"
            : "text-ink-3 group-hover:text-foreground"
        }`}
        strokeWidth={1.75}
      />
    </Link>
  );
}
