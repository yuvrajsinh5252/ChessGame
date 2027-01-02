import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";

export const metadata: Metadata = generatePageSEO({
  title: "Privacy Policy",
  description:
    "Learn how Chessmate collects, uses, and protects your account information, match data, and chat messages.",
  path: "privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-svh pt-24 pb-20">
      <MaxWidthWrapper className="max-w-2xl">
        <article className="space-y-7 text-ink-2 leading-relaxed">
          <header className="space-y-1.5 border-b border-border pb-5">
            <p className="text-xs font-medium text-brand">
              Legal
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              Privacy Policy
            </h1>
            <p className="font-mono text-xs text-ink-3">
              Last updated: January 1, 2027
            </p>
          </header>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              1. Information We Collect
            </h2>
            <p>
              When you sign in to Chessmate (
              <a
                href="https://chess.yuvrajsinh.dev"
                className="text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                chess.yuvrajsinh.dev
              </a>
              ) using Google or GitHub OAuth, we receive and store the basic
              profile information provided by your chosen identity provider:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Name / display name</li>
              <li>Email address (used to identify your account)</li>
              <li>Profile avatar URL</li>
              <li>
                OAuth provider account identifiers and tokens stored solely for
                authentication by Auth.js
              </li>
            </ul>
            <p>
              While you use the service, we also store your chess game states,
              match history, Elo rating and statistics, friend connections, and
              in-game chat messages.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Authenticate your account and keep you signed in securely.</li>
              <li>
                Enable online multiplayer rooms, real-time matchmaking, and
                in-game chat.
              </li>
              <li>
                Track your match history, Elo rating, achievements, and friend
                list.
              </li>
              <li>Prevent abuse, cheating, and unauthorized access.</li>
            </ul>
            <p>
              We do not sell, rent, or trade your personal information to third
              parties.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              3. Third-Party Services
            </h2>
            <p>Chessmate relies on the following services to operate:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Google &amp; GitHub OAuth</strong>{" "}
                for authentication.
              </li>
              <li>
                <strong className="text-foreground">Vercel</strong> for hosting
                and serverless execution.
              </li>
              <li>
                <strong className="text-foreground">PostgreSQL (Neon)</strong>{" "}
                for storing account, game, matchmaking queue, rating, chat, and
                friend records.
              </li>
              <li>
                <strong className="text-foreground">Pusher</strong> for
                authenticated real-time game and chat events.
              </li>
              <li>
                <strong className="text-foreground">stockfish.online</strong> (with{" "}
                <strong className="text-foreground">chess-api.com</strong> fallback) to
                compute AI opponent moves (only the board position/FEN is sent;
                no personal data).
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              4. Cookies &amp; Local Storage
            </h2>
            <p>
              Chessmate uses essential HTTP-only session cookies strictly for
              authentication and CSRF protection. Browser local storage /
              IndexedDB may be used for local game state and theme preferences.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              5. Data Visibility &amp; Security
            </h2>
            <p>
              Your display name, avatar, rating, and basic game statistics are
              visible on your public profile page. Your email address is never
              shown on public profiles or in user search results. Real-time game
              and chat channels are restricted to authenticated room
              participants.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              6. Data Deletion &amp; Contact
            </h2>
            <p>
              You may request deletion of your account and associated data at
              any time by emailing{" "}
              <a
                href="mailto:yuvrajsinh476@gmail.com"
                className="text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                yuvrajsinh476@gmail.com
              </a>
              . You can also revoke Chessmate&apos;s access at any time from
              your Google Account or GitHub settings.
            </p>
          </section>

          <footer className="pt-5 border-t border-border flex items-center gap-6 font-mono text-xs">
            <Link href="/" className="text-brand hover:underline underline-offset-4">
              Back to Home
            </Link>
            <Link href="/terms" className="text-ink-2 hover:text-foreground">
              Terms of Service
            </Link>
          </footer>
        </article>
      </MaxWidthWrapper>
    </main>
  );
}
