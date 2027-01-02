"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LogIn, LogOut, User, Users } from "lucide-react";
import MaxWidthWrapper from "./MaxWidthWrapper";
import Chat from "../online-mode/chat/chatbox";
import { ChessTheme } from "../themes/chess-theme";
import ThemeToggle from "../themes/theme-toggle";
import { Button } from "../ui/button";
import { HamburgerMenu, MobileNavDrawer } from "./HamburgerMenu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { FriendsList } from "../friends/FriendsList";
import { UserSearch } from "../friends/UserSearch";

const NAV_LINKS = [
  { href: "/online-multiplayer", label: "Online" },
  { href: "/computer", label: "Computer" },
  { href: "/two-player", label: "Local" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const roomID = pathname?.split("/").pop() || "";
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-background/85 backdrop-blur-md">
      <MaxWidthWrapper className="flex h-[76px] items-center justify-between gap-4">
        {/* Iconic brand mark + wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-3 text-foreground transition-opacity hover:opacity-90"
        >
          <Image
            src="/logo.png"
            width={36}
            height={36}
            alt=""
            priority
            className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-[20px] font-semibold tracking-[-0.02em]">
            Chessmate
          </span>
        </Link>

        {/* Compact nav on inner pages only — keeps homepage uncluttered */}
        {!isHome && (
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1.5"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 text-[15px] font-medium rounded-md transition-colors duration-150 ${
                    isActive
                      ? "text-foreground bg-surface-2"
                      : "text-ink-2 hover:text-foreground hover:bg-surface-2/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right controls */}
        <div className="hidden md:flex items-center gap-2">
          <ChessTheme />
          <ThemeToggle />

          {status === "loading" ? (
            <div className="ml-1.5 h-10 w-10 rounded-full bg-surface-2 animate-pulse" />
          ) : session ? (
            <div className="flex items-center gap-2 ml-0.5">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Friends"
                title="Friends"
                onClick={() => setIsFriendsOpen(true)}
                className="h-10 w-10 text-ink-2 hover:text-foreground"
              >
                <Users className="h-[21px] w-[21px]" strokeWidth={1.75} />
              </Button>
              <button
                type="button"
                aria-label="Open account menu"
                title={session.user?.name || "Account"}
                onClick={() => setIsProfileOpen(true)}
                className="ml-0.5 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-1 ring-border/80 transition-all hover:ring-ink-3 cursor-pointer"
              >
                <Image
                  src={session.user?.image || "/logo.png"}
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                  alt={session.user?.name || "Profile"}
                />
              </button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="default"
              onClick={() => signIn()}
              className="ml-1.5 gap-2"
            >
              <LogIn className="h-[18px] w-[18px]" strokeWidth={1.75} />
              <span>Sign in</span>
            </Button>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 md:hidden">
          {pathname?.startsWith("/online-multiplayer/room/") && (
            <Chat roomId={roomID} />
          )}
          <HamburgerMenu
            isOpen={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          />
        </div>
      </MaxWidthWrapper>

      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        pathname={pathname}
        status={status}
        session={session}
        onOpenFriends={() => {
          setIsMobileMenuOpen(false);
          setIsFriendsOpen(true);
        }}
        onOpenProfile={() => {
          setIsMobileMenuOpen(false);
          setIsProfileOpen(true);
        }}
      />

      {/* Shared Friends Dialog */}
      <Dialog open={isFriendsOpen} onOpenChange={setIsFriendsOpen}>
        <DialogTrigger className="sr-only">Friends</DialogTrigger>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Friends &amp; players</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-1">
            <UserSearch />
            <div className="border-t border-border pt-4">
              <FriendsList />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Shared Profile Dialog */}
      {session && (
        <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
          <DialogContent className="sm:max-w-[380px]">
            <DialogHeader>
              <DialogTitle>Account</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 pt-1">
              <div className="flex items-center gap-3.5 py-2">
                <Image
                  src={session.user?.image || "/logo.png"}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full object-cover"
                  alt={session.user?.name || "Profile"}
                />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {session.user?.name}
                  </p>
                  <p className="truncate text-xs text-ink-2">
                    {session.user?.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/profile" onClick={() => setIsProfileOpen(false)}>
                    <User className="h-4 w-4" strokeWidth={1.75} />
                    View profile &amp; stats
                  </Link>
                </Button>
                <Button
                  variant="brand"
                  className="w-full justify-start"
                  onClick={() => signOut()}
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  Sign out
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </header>
  );
}
