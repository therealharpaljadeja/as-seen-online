import Link from "next/link";
import {
  ArrowRight,
  Code,
  DatabaseCheck,
  Globe,
  Play,
  Sparkles,
  Zap,
} from "kubai-icons-react/line";
import { getCurrentUser } from "@/lib/auth";
import { PlatformIcon } from "@/components/PlatformIcon";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      {/* Translucent Minimal Header (Dub-inspired) */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#111111]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white shadow-xs">
              <Play size={13} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>

          <nav className="flex items-center gap-2">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
              >
                Open dashboard
                <ArrowRight size={13} strokeWidth={2} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
                >
                  Get started
                  <ArrowRight size={13} strokeWidth={2} />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Centered Editorial Hero */}
      <main className="relative flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(#e5e5e5_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,white_35%,transparent)]"
        />

        <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-20 sm:pt-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-1 text-xs font-medium text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <Sparkles size={13} strokeWidth={1.8} />
              <span>Powered by Oriane</span>
              <span className="text-neutral-300">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <PlatformIcon platform="tiktok" className="h-3 w-3" />
                <PlatformIcon platform="instagram" className="h-3 w-3" />
                <PlatformIcon platform="youtube" className="h-3.5 w-3.5" />
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-[#111111] sm:text-[54px] sm:leading-[1.06]">
              Social video reviews, cached once and embedded anywhere.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-neutral-500">
              Search real creators talking about your product across TikTok,
              Instagram Reels, and YouTube. Deduplicate cross-posts, curate your
              Pinterest-style wall, and ship it with two lines of HTML.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
              >
                {user ? "Go to your walls" : "Create your first wall"}
                <ArrowRight size={15} strokeWidth={2} />
              </Link>
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-full border border-black/[0.1] bg-white px-6 py-2.5 text-sm font-medium text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#FAFAFA]"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>

          {/* Minimal Embed Snippet Showcase */}
          <div className="mx-auto mt-14 max-w-3xl rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="rounded-xl border border-black/[0.06] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-600">
                  <Code size={14} strokeWidth={1.8} />
                  <span>Universal HTML Embed</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
                  <Zap size={11} strokeWidth={2} />
                  0 Oriane API calls per visitor
                </span>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-[#111113] p-4 font-mono text-xs leading-relaxed text-neutral-200">
                <code>{`<div data-as-seen-online="your-product"></div>\n<script src="https://as-seen-online.vercel.app/embed.js" async></script>`}</code>
              </pre>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <Globe size={13} strokeWidth={1.8} />
                  Shopify, Webflow, WordPress, Framer &amp; plain HTML
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <DatabaseCheck size={13} strokeWidth={1.8} />
                  Shadow DOM isolated &amp; Edge cached
                </span>
              </div>
            </div>
          </div>

          {/* 3 Minimal Value Cards */}
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-[#111111]">
                <Sparkles size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                Oriane Video Discovery
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Search captions, transcripts, and hashtags across TikTok,
                Instagram, and YouTube with automatic cross-platform
                deduplication.
              </p>
            </div>

            <div className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-[#111111]">
                <DatabaseCheck size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                Cached Once, Served Fast
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Results are persisted in Postgres and edge-cached. Visitor page
                loads never trigger live Oriane API requests.
              </p>
            </div>

            <div className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-[#111111]">
                <Code size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                Drop-In Pinterest Wall
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Responsive left-to-right masonry with on-video creator stats,
                direct original-post links, and built-in lightbox playback.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-black/[0.06] py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 text-xs text-neutral-400">
          <span>As Seen Online</span>
          <span>Powered by Oriane API</span>
        </div>
      </footer>
    </div>
  );
}
