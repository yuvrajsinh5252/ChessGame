import type { Metadata } from "next";
import Link from "next/link";
import { generatePageSEO } from "@/lib/seo";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";

export const metadata: Metadata = generatePageSEO({
  title: "Terms of Service",
  description: "Terms of Service for using Chessmate.",
  path: "terms",
});

export default function TermsOfServicePage() {
  return (
    <main className="min-h-svh pt-28 pb-20">
      <MaxWidthWrapper className="max-w-xl">
        <article className="space-y-9 text-[15px] leading-relaxed text-ink-2">
          <header className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Terms of Service
            </h1>
            <p className="text-sm text-ink-3">Updated January 2, 2027</p>
          </header>

          <p>
            By using Chessmate at{" "}
            <a
              href="https://chess.yuvrajsinh.dev"
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              chess.yuvrajsinh.dev
            </a>
            , you agree to these terms and our{" "}
            <Link
              href="/privacy"
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Privacy Policy
            </Link>
            .
          </p>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Accounts
            </h2>
            <p>
              Online play, chat, friends, and profiles require signing in with a
              Google or GitHub account. You are responsible for activity under
              your account.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Acceptable use
            </h2>
            <p>
              Please do not send abusive or spam messages in chat, disrupt the
              service, attempt unauthorized access, or use automated scripts to
              manipulate matchmaking or ratings.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Availability and liability
            </h2>
            <p>
              Chessmate is a personal project provided &quot;as is&quot; without
              warranties of uptime or fitness for a particular purpose. Features
              or accounts may be modified or removed if needed, including for
              abuse. To the extent permitted by law, the maintainer is not
              liable for indirect or consequential damages from using the site.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-foreground">
              Contact
            </h2>
            <p>
              Questions about these terms can be sent to{" "}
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
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
          </nav>
        </article>
      </MaxWidthWrapper>
    </main>
  );
}
