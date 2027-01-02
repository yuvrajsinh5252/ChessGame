"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { LogIn, Menu, Users, X } from "lucide-react";
import { ChessTheme } from "../themes/chess-theme";
import ThemeToggle from "../themes/theme-toggle";
import { Button } from "../ui/button";

const MOBILE_LINKS = [
  { href: "/online-multiplayer", label: "Online match" },
  { href: "/computer", label: "Play computer" },
  { href: "/two-player", label: "Local match" },
] as const;

interface HamburgerMenuProps {
  isOpen: boolean;
  onClick: () => void;
}

export function HamburgerMenu({ isOpen, onClick }: HamburgerMenuProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
      className="md:hidden text-foreground"
    >
      {isOpen ? (
        <X className="h-5 w-5" strokeWidth={1.75} />
      ) : (
        <Menu className="h-5 w-5" strokeWidth={1.75} />
      )}
    </Button>
  );
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  pathname,
  status,
  session,
  onOpenFriends,
  onOpenProfile,
}: {
  isOpen: boolean;
  onClose: () => void;
  pathname: string | null;
  status: string;
  session: any;
  onOpenFriends: () => void;
  onOpenProfile: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="border-t border-border bg-card px-5 py-4 md:hidden">
      <nav aria-label="Mobile" className="flex flex-col gap-1 pb-4 border-b border-border">
        {MOBILE_LINKS.map((link) => {
          const isActive =
            pathname === link.href || pathname?.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-surface-2 text-brand"
                  : "text-foreground hover:bg-surface-2"
              }`}
            >
              {link.label}
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between pt-4 gap-3">
        <div className="flex items-center gap-1">
          <ChessTheme />
          <ThemeToggle />
          {session && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Friends"
              onClick={onOpenFriends}
              className="text-ink-2 hover:text-foreground"
            >
              <Users className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </Button>
          )}
        </div>

        {status === "loading" ? (
          <div className="h-9 w-9 rounded-full bg-surface-2 animate-pulse" />
        ) : session ? (
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-sm font-medium hover:bg-surface-2 cursor-pointer"
          >
            <Image
              src={session.user?.image || "/logo.png"}
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
              alt={session.user?.name || "Profile"}
            />
            <span className="max-w-[120px] truncate">{session.user?.name}</span>
          </button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onClose();
              signIn();
            }}
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} />
            <span>Sign in</span>
          </Button>
        )}
      </div>
    </div>
  );
}
