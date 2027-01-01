import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Terms of Service",
  description:
    "Terms of Service governing your use of the Chessmate online chess platform.",
  path: "terms",
});

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm space-y-6 text-gray-700 dark:text-gray-200 leading-relaxed">
          <div className="space-y-2 border-b border-gray-200 dark:border-gray-700 pb-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Terms of Service
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Last updated: January 1, 2027
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using Chessmate (
              <a
                href="https://chess.yuvrajsinh.dev"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                chess.yuvrajsinh.dev
              </a>
              ), you agree to be bound by these Terms of Service and our{" "}
              <Link
                href="/privacy"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              2. Accounts &amp; Access
            </h2>
            <p>
              Online multiplayer, matchmaking, chat, friends, and player
              profiles require signing in with a valid Google or GitHub account.
              You are responsible for activity conducted through your account.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              3. Acceptable Use &amp; Fair Play
            </h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                Send abusive, harassing, unlawful, or spam content through
                in-game chat.
              </li>
              <li>
                Attempt to exploit, disrupt, rate-abuse, or gain unauthorized
                access to the application, database, APIs, or other users&apos;
                games or accounts.
              </li>
              <li>
                Use automated bots or scripts to manipulate matchmaking or
                ratings.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              4. Availability &amp; Disclaimer
            </h2>
            <p>
              Chessmate is provided &quot;as is&quot; and &quot;as
              available&quot; without warranties of any kind. We may modify,
              suspend, or discontinue features or accounts at any time,
              including for violations of these terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              5. Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, Chessmate and its
              maintainers shall not be liable for any indirect, incidental, or
              consequential damages arising from your use of the service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              6. Contact
            </h2>
            <p>
              If you have questions about these Terms, contact{" "}
              <a
                href="mailto:yuvrajsinh476@gmail.com"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                yuvrajsinh476@gmail.com
              </a>
              .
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
              href="/privacy"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
