import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";

export const metadata: Metadata = generatePageSEO({
  title: "Terms of Service",
  description:
    "Terms of Service governing your use of the Chessmate online chess platform.",
  path: "terms",
});

export default function TermsOfServicePage() {
  return (
    <main className="min-h-svh pt-24 pb-20">
      <MaxWidthWrapper className="max-w-2xl">
        <article className="space-y-7 text-ink-2 leading-relaxed">
          <header className="space-y-1.5 border-b border-border pb-5">
            <p className="text-xs font-medium text-brand">
              Legal
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              Terms of Service
            </h1>
            <p className="font-mono text-xs text-ink-3">
              Last updated: January 1, 2027
            </p>
          </header>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using Chessmate (
              <a
                href="https://chess.yuvrajsinh.dev"
                className="text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                chess.yuvrajsinh.dev
              </a>
              ), you agree to be bound by these Terms of Service and our{" "}
              <Link
                href="/privacy"
                className="text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              2. Accounts &amp; Access
            </h2>
            <p>
              Online multiplayer, matchmaking, chat, friends, and player
              profiles require signing in with a valid Google or GitHub account.
              You are responsible for activity conducted through your account.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              3. Acceptable Use &amp; Fair Play
            </h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1">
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

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              4. Availability &amp; Disclaimer
            </h2>
            <p>
              Chessmate is provided &quot;as is&quot; and &quot;as
              available&quot; without warranties of any kind. We may modify,
              suspend, or discontinue features or accounts at any time,
              including for violations of these terms.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              5. Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, Chessmate and its
              maintainers shall not be liable for any indirect, incidental, or
              consequential damages arising from your use of the service.
            </p>
          </section>

          <section className="space-y-2.5 text-sm sm:text-[15px]">
            <h2 className="font-display text-xl font-semibold text-foreground">
              6. Contact
            </h2>
            <p>
              If you have questions about these Terms, contact{" "}
              <a
                href="mailto:yuvrajsinh476@gmail.com"
                className="text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                yuvrajsinh476@gmail.com
              </a>
              .
            </p>
          </section>

          <footer className="pt-5 border-t border-border flex items-center gap-6 font-mono text-xs">
            <Link href="/" className="text-brand hover:underline underline-offset-4">
              Back to Home
            </Link>
            <Link href="/privacy" className="text-ink-2 hover:text-foreground">
              Privacy Policy
            </Link>
          </footer>
        </article>
      </MaxWidthWrapper>
    </main>
  );
}
