import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { generatePageSEO } from "@/lib/seo";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import { SignInCard } from "@/Components/auth/SignInCard";

export const metadata: Metadata = generatePageSEO({
  title: "Sign in",
  description:
    "Sign in to Chessmate with GitHub or Google to play online matches, track your Elo rating, and connect with friends.",
  path: "signin",
});

function sanitizeCallbackUrl(raw?: string): string {
  if (!raw) return "/";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const parsed = new URL(raw);
    if (
      parsed.hostname === "chess.yuvrajsinh.dev" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    ) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
    }
  } catch {
    // Ignore malformed URLs
  }
  return "/";
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl);
  const session = await auth();

  if (session?.user) {
    redirect(safeCallbackUrl);
  }

  return (
    <main className="min-h-svh pt-[76px] pb-12 flex items-center justify-center">
      <MaxWidthWrapper className="flex justify-center">
        <SignInCard callbackUrl={safeCallbackUrl} error={params.error} />
      </MaxWidthWrapper>
    </main>
  );
}
