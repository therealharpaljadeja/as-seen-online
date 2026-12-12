import Link from "next/link";
import { ArrowRight, Code2, Database, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      {/* Minimal Header */}
      <header className="border-b border-[#EAEAEA]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#111111] text-[11px] font-bold text-white">
              AS
            </span>
            <span>As Seen Online</span>
          </Link>

          <nav className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
              >
                Open dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-xs font-medium text-neutral-600 hover:text-[#111111] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                >
                  Get started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-1 text-xs text-neutral-600">
            <span>Powered by Oriane · TikTok, Instagram &amp; YouTube</span>
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl sm:leading-[1.1]">
            Turn real social reviews into an embeddable video wall.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-neutral-500">
            Search public review videos of your product across TikTok, Instagram, and
            YouTube. Curate the best clips, cache them once, and embed a fast,
            Shadow-DOM-isolated video wall on your product page with two lines of HTML.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              {user ? "Go to your walls" : "Create your first wall"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                href="/login"
                className="inline-flex items-center rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-medium text-[#111111] hover:bg-[#FAFAFA] transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        {/* 3 Minimal Value Cards */}
        <div className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA]/60 p-5">
            <Sparkles className="h-4 w-4 text-[#111111]" />
            <h2 className="mt-3 text-sm font-semibold">Oriane Video Search</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
              Query captions, transcripts, and hashtags across TikTok, Instagram
              Reels, and YouTube in one search.
            </p>
          </div>
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA]/60 p-5">
            <Database className="h-4 w-4 text-[#111111]" />
            <h2 className="mt-3 text-sm font-semibold">Cached Once, Served Fast</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
              Results are persisted in your database and edge-cached. Visitors never
              trigger live Oriane API calls.
            </p>
          </div>
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA]/60 p-5">
            <Code2 className="h-4 w-4 text-[#111111]" />
            <h2 className="mt-3 text-sm font-semibold">Two-Line Embed</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
              Drop a single script tag or iframe into Shopify, Webflow, Next.js, or
              plain HTML — styles stay isolated via Shadow DOM.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#EAEAEA] py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 text-xs text-neutral-400">
          <span>As Seen Online</span>
          <span>Built with Oriane API</span>
        </div>
      </footer>
    </div>
  );
}
