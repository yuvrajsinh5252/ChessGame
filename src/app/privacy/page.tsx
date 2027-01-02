import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";

export const metadata: Metadata = generatePageSEO({
  title: "Privacy Policy",
  description:
    "How Chessmate collects, uses, and protects your Google or GitHub sign-in data, games, and messages.",
  path: "privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-svh pt-28 pb-20">
      <MaxWidthWrapper className="max-w-xl">
        <article className="space-y-9 text-[15px] leading-relaxed text-ink-2">
          <header className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Privacy Policy
            </h1>
            <p className="text-sm text-ink-3">Updated January 2, 2027</p>
          </header>

          <p>
            Chessmate is a personal chess web app at{" "}
            <a
              href="https://chess.yuvrajsinh.dev"
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              chess.yuvrajsinh.dev
            </a>
            . Signing in with Google or GitHub is only required for online
            games, matchmaking, friends, and profiles.
          </p>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Information collected
            </h2>
            <p>
              When you sign in, we store your name, email address, profile
              image URL, and OAuth account identifiers provided by Google or
              GitHub. For gameplay, we store your games, ratings, stats, friend
              connections, and room chat messages.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              How it is used
            </h2>
            <p>
              This data is used solely to authenticate your account, run online
              rooms and matchmaking, show your profile and history, and prevent
              abuse. We do not sell, rent, or share your personal information
              with advertisers or data brokers.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Services used
            </h2>
            <ul className="space-y-1.5 text-sm">
              <li>
                <span className="font-medium text-foreground">
                  Google &amp; GitHub OAuth
                </span>{" "}
                — account sign-in
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Vercel &amp; Neon PostgreSQL
                </span>{" "}
                — hosting and database storage
              </li>
              <li>
                <span className="font-medium text-foreground">Pusher</span> —
                real-time game moves and room chat
              </li>
              <li>
                <span className="font-medium text-foreground">
                  stockfish.online / chess-api.com
                </span>{" "}
                — computer moves (board FEN only, no personal data)
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Cookies and storage
            </h2>
            <p>
              Essential HTTP-only cookies keep you signed in and protect against
              CSRF. Local browser storage and IndexedDB are used only for local
              games and board preferences.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Visibility and deletion
            </h2>
            <p>
              Your name, avatar, rating, and basic stats appear on your public
              profile; your email address is never shown publicly. You can
              revoke access from your Google or GitHub settings at any time, or
              request full account deletion at{" "}
              <a
                href="mailto:yuvrajsinh476@gmail.com"
                className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
              >
                yuvrajsinh476@gmail.com
              </a>
              .
            </p>
          </section>

          <nav
            aria-label="Legal navigation"
            className="flex items-center gap-6 pt-4 text-sm text-ink-3"
          >
            <Link
              href="/"
              className="transition-colors hover:text-foreground"
            >
              Home
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms of Service
            </Link>
          </nav>
        </article>
      </MaxWidthWrapper>
    </main>
  );
}
