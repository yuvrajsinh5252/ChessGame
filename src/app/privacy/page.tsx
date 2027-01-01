import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Privacy Policy",
  description:
    "Learn how Chessmate collects, uses, and protects your account information, match data, and chat messages.",
  path: "privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm space-y-6 text-gray-700 dark:text-gray-200 leading-relaxed">
          <div className="space-y-2 border-b border-gray-200 dark:border-gray-700 pb-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Privacy Policy
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Last updated: January 1, 2027
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              When you sign in to Chessmate (
              <a
                href="https://chess.yuvrajsinh.dev"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                chess.yuvrajsinh.dev
              </a>
              ) using Google or GitHub OAuth, we receive and store the basic
              profile information provided by your chosen identity provider:
            </p>
            <ul className="list-disc pl-6 space-y-1">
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

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc pl-6 space-y-1">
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

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              3. Third-Party Services
            </h2>
            <p>Chessmate relies on the following services to operate:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                <strong>Google &amp; GitHub OAuth</strong> for authentication.
              </li>
              <li>
                <strong>Vercel</strong> for hosting and serverless execution.
              </li>
              <li>
                <strong>PostgreSQL (Neon)</strong> for storing account, game,
                rating, chat, and friend records.
              </li>
              <li>
                <strong>Pusher</strong> for authenticated real-time game and
                chat events.
              </li>
              <li>
                <strong>Upstash Redis</strong> for temporary matchmaking queue
                state.
              </li>
              <li>
                <strong>chess-api.com</strong> to compute AI opponent moves
                (only the board position/FEN is sent; no personal data).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              4. Cookies &amp; Local Storage
            </h2>
            <p>
              Chessmate uses essential HTTP-only session cookies strictly for
              authentication and CSRF protection. Browser local storage /
              IndexedDB may be used for local game state and theme preferences.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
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

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              6. Data Deletion &amp; Contact
            </h2>
            <p>
              You may request deletion of your account and associated data at
              any time by emailing{" "}
              <a
                href="mailto:yuvrajsinh476@gmail.com"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                yuvrajsinh476@gmail.com
              </a>
              . You can also revoke Chessmate&apos;s access at any time from
              your Google Account or GitHub settings.
            </p>
          </section>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-sm flex gap-4">
            <Link
              href="/"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Home
            </Link>
            <Link
              href="/terms"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
