import Link from "next/link";
import {
  ArrowRight,
  Code,
  DatabaseCheck,
  Play,
  Sparkles,
  Tag,
  Zap,
} from "kubai-icons-react/line";
import { PlatformIcon } from "@/components/PlatformIcon";
import { getCurrentUser } from "@/lib/auth";
import type { Platform } from "@/lib/types";

export const dynamic = "force-dynamic";

const LEGACY_TEXT_REVIEWS = [
  {
    author: "John D.",
    date: "2 months ago",
    title: "Great product!",
    body: "Works as advertised. Fast shipping and nice packaging. Would buy again.",
  },
  {
    author: "Sarah M.",
    date: "3 months ago",
    title: "5 stars",
    body: "Arrived on time. Exactly what I expected from the description.",
  },
  {
    author: "Verified Buyer",
    date: "4 months ago",
    title: "Very happy with my purchase",
    body: "Good quality for the price. Easy to set up right out of the box.",
  },
  {
    author: "Michael R.",
    date: "4 months ago",
    title: "Recommended",
    body: "Nice build quality. Been using it for a week and no complaints so far.",
  },
  {
    author: "Emily K.",
    date: "5 months ago",
    title: "Love it!",
    body: "Super fast delivery. Looks just like the photos on the website.",
  },
  {
    author: "David T.",
    date: "5 months ago",
    title: "Does the job",
    body: "Solid purchase. Customer support answered my question quickly.",
  },
  {
    author: "Rachel P.",
    date: "6 months ago",
    title: "Good value",
    body: "Bought this as a gift and they really liked it. Five stars.",
  },
  {
    author: "Verified Buyer",
    date: "6 months ago",
    title: "Nice!",
    body: "Everything arrived intact. Works great on my desk setup.",
  },
  {
    author: "Chris L.",
    date: "7 months ago",
    title: "Happy customer",
    body: "Simple, clean, and reliable. Would recommend to friends.",
  },
  {
    author: "Anna W.",
    date: "8 months ago",
    title: "As described",
    body: "Packaging was neat and delivery took three days. Works fine.",
  },
];

interface HeroVideoTile {
  id: string;
  platform: Platform;
  handle: string;
  viewsLabel: string;
  thumbnailUrl: string;
  aspectClass: string;
}

const HERO_VIDEO_TILES: HeroVideoTile[] = [
  {
    id: "hero-1",
    platform: "instagram",
    handle: "htx_studio",
    viewsLabel: "7.8M",
    thumbnailUrl: "/hero/video-1.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "hero-2",
    platform: "instagram",
    handle: "unboxtherapy",
    viewsLabel: "7.6M",
    thumbnailUrl: "/hero/video-2.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "hero-3",
    platform: "tiktok",
    handle: "martha30s",
    viewsLabel: "4.3M",
    thumbnailUrl: "/hero/video-3.webp",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "hero-4",
    platform: "tiktok",
    handle: "comfortfilmsss",
    viewsLabel: "4.2M",
    thumbnailUrl: "/hero/video-4.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "hero-5",
    platform: "tiktok",
    handle: "unboxtherapyofficial",
    viewsLabel: "3.8M",
    thumbnailUrl: "/hero/video-5.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "hero-6",
    platform: "tiktok",
    handle: "shervinshares",
    viewsLabel: "3.7M",
    thumbnailUrl: "/hero/video-6.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "hero-7",
    platform: "instagram",
    handle: "paulstanleyd",
    viewsLabel: "3.6M",
    thumbnailUrl: "/hero/video-7.webp",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "hero-8",
    platform: "tiktok",
    handle: "thewellnessprocess",
    viewsLabel: "3.4M",
    thumbnailUrl: "/hero/video-8.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "hero-9",
    platform: "tiktok",
    handle: "gadzhiimindset",
    viewsLabel: "3.2M",
    thumbnailUrl: "/hero/video-9.webp",
    aspectClass: "aspect-[4/5]",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  const videoColumns: HeroVideoTile[][] = [[], [], []];
  HERO_VIDEO_TILES.forEach((tile, idx) => {
    videoColumns[idx % 3].push(tile);
  });

  const leftReviewsColA = LEGACY_TEXT_REVIEWS.filter((_, i) => i % 2 === 0);
  const leftReviewsColB = LEGACY_TEXT_REVIEWS.filter((_, i) => i % 2 === 1);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0e0f10]">
      {/* Contrast Light Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#e6e6ec] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#0e0f10]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff5065] text-white">
              <Play size={13} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>

          <nav className="flex items-center gap-2">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff5065] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#ff5c35]"
              >
                Open dashboard
                <ArrowRight size={13} strokeWidth={2} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg bg-[#0e0f10] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2f3133]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff5065] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#ff5c35]"
                >
                  Get started
                  <ArrowRight size={13} strokeWidth={2} />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Full-Bleed Animated Split-Screen Hero: 30s Text Reviews (Left) vs. 30s Creator Videos (Right) */}
        <section className="relative h-[700px] lg:h-[calc(100vh-3.5rem)] min-h-[640px] w-full overflow-hidden border-b border-[#e6e6ec]">
          {/* Decorative Non-Interactive Split Scrolling Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-1 md:grid-cols-2 select-none"
          >
            {/* LEFT HALF — Muted 30s Scrolling Legacy Text Reviews on Fog (#f4f4f8) */}
            <div className="relative h-full overflow-hidden bg-[#f4f4f8] px-6 sm:px-10">
              <div className="grid h-full grid-cols-1 gap-3 sm:grid-cols-2 opacity-75">
                {/* Column A: 30s scroll up */}
                <div className="overflow-hidden">
                  <div className="hero-marquee-up flex flex-col gap-3">
                    {[
                      ...leftReviewsColA,
                      ...leftReviewsColA,
                      ...leftReviewsColA,
                      ...leftReviewsColA,
                    ].map((rev, i) => (
                      <div
                        key={`a-${i}`}
                        className="rounded-xl border border-[#e6e6ec] bg-white p-4 shadow-[0_5px_25px_rgba(38,42,62,0.04)]"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#7a7b7c]">
                          <span className="tracking-widest text-[#7a7b7c]/70">
                            ★★★★★
                          </span>
                          <span>{rev.date}</span>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#666666]">
                          {rev.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#7a7b7c]">
                          {rev.body}
                        </p>
                        <p className="mt-2.5 text-[10px] font-medium text-[#7a7b7c]">
                          — {rev.author}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column B: 30s scroll down */}
                <div className="hidden overflow-hidden sm:block">
                  <div className="hero-marquee-down flex flex-col gap-3">
                    {[
                      ...leftReviewsColB,
                      ...leftReviewsColB,
                      ...leftReviewsColB,
                      ...leftReviewsColB,
                    ].map((rev, i) => (
                      <div
                        key={`b-${i}`}
                        className="rounded-xl border border-[#e6e6ec] bg-white p-4 shadow-[0_5px_25px_rgba(38,42,62,0.04)]"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#7a7b7c]">
                          <span className="tracking-widest text-[#7a7b7c]/70">
                            ★★★★★
                          </span>
                          <span>{rev.date}</span>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#666666]">
                          {rev.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#7a7b7c]">
                          {rev.body}
                        </p>
                        <p className="mt-2.5 text-[10px] font-medium text-[#7a7b7c]">
                          — {rev.author}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top & bottom edge fades */}
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#f4f4f8] to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f4f4f8] to-transparent" />
            </div>

            {/* RIGHT HALF — Vibrant 30s Scrolling Creator Video Wall on Pure White (#ffffff) */}
            <div className="relative hidden h-full overflow-hidden bg-white px-6 sm:px-8 md:block">
              <div className="grid h-full grid-cols-3 gap-3">
                {videoColumns.map((col, colIdx) => {
                  const animClass =
                    colIdx === 1
                      ? "hero-marquee-down"
                      : colIdx === 2
                        ? "hero-marquee-up-slow"
                        : "hero-marquee-up";
                  return (
                    <div key={colIdx} className="overflow-hidden">
                      <div className={`${animClass} flex flex-col gap-3`}>
                        {[...col, ...col, ...col, ...col].map((tile, idx) => (
                          <div
                            key={`${tile.id}-${idx}`}
                            className={`relative overflow-hidden rounded-xl border border-[#e6e6ec] bg-[#0e0f10] shadow-[0_5px_25px_rgba(38,42,62,0.06)] ${tile.aspectClass}`}
                          >
                            <img
                              src={tile.thumbnailUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f10]/85 via-black/10 to-black/15" />

                            {/* Top-left platform badge */}
                            <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#0e0f10]/70 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                              <PlatformIcon
                                platform={tile.platform}
                                className="h-3 w-3"
                              />
                            </div>

                            {/* Bottom creator social overlay */}
                            <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 text-[11px] text-white">
                              <span className="truncate font-medium">
                                @{tile.handle}
                              </span>
                              <span className="shrink-0 text-[10px] font-medium text-[#ff5065] tabular-nums">
                                {tile.viewsLabel}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Top & bottom edge fades */}
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent" />
            </div>
          </div>

          {/* Crisp Center Split Divider */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[#e6e6ec] md:block"
          />

          {/* Centered Floating Pure White Sign-Up Card */}
          <div className="relative z-20 flex h-full items-center justify-center px-4 py-12">
            <div className="w-full max-w-[460px] rounded-xl border border-[#e6e6ec] bg-white/95 p-7 sm:p-8 shadow-[0_5px_25px_rgba(38,42,62,0.08)] backdrop-blur-md">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#ffe9eb] px-2.5 py-1 text-[11px] font-medium text-[#ff5065]">
                <Sparkles size={12} strokeWidth={2} />
                <span>Replace text reviews</span>
                <span className="text-[#ff5065]/40">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#0e0f10]">
                  <PlatformIcon platform="tiktok" className="h-3 w-3" />
                  <PlatformIcon platform="instagram" className="h-3 w-3" />
                  <PlatformIcon platform="youtube" className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0e0f10] sm:text-[34px] sm:leading-[1.12]">
                Replace text reviews with real creator videos.
              </h1>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#ff5065] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#ff5c35]"
                >
                  {user ? "Open your dashboard" : "Create free account"}
                  <ArrowRight size={15} strokeWidth={2} />
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-lg border border-[#0e0f10] bg-white px-4 py-2.5 text-sm font-medium text-[#0e0f10] transition-colors hover:bg-[#f4f4f8]"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Feature & Embed Section (White Silence + Coral Signal) */}
        <section className="mx-auto max-w-5xl px-6 py-20">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e6e6ec] bg-white p-6 shadow-[0_5px_25px_rgba(38,42,62,0.06)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffe9eb] text-[#ff5065]">
                <Sparkles size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-[#0e0f10]">
                Oriane Video Discovery
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                Search captions, transcripts, and hashtags across TikTok,
                Instagram, and YouTube with automatic cross-platform
                deduplication.
              </p>
            </div>

            <div className="rounded-xl border border-[#e6e6ec] bg-white p-6 shadow-[0_5px_25px_rgba(38,42,62,0.06)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffe9eb] text-[#ff5065]">
                <Tag size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-[#0e0f10]">
                Creator Coupon Dropdown
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                Automatically surface verified creator promo codes from captions
                and embed a collapsible one-click copy dropdown below Add to
                Cart.
              </p>
            </div>

            <div className="rounded-xl border border-[#e6e6ec] bg-white p-6 shadow-[0_5px_25px_rgba(38,42,62,0.06)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffe9eb] text-[#ff5065]">
                <DatabaseCheck size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-[#0e0f10]">
                Cached Once, Served Fast
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                Persisted in Postgres and delivered in an isolated Shadow DOM.
                Shopper loads never trigger live Oriane API requests.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-[#e6e6ec] bg-[#f4f4f8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e6ec] pb-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0e0f10]">
                <Code size={14} strokeWidth={1.8} className="text-[#ff5065]" />
                <span>Universal HTML Embed</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ffe9eb] px-2 py-0.5 text-[11px] font-medium text-[#ff5065]">
                <Zap size={11} strokeWidth={2} />
                Two lines of HTML
              </span>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-lg bg-[#0e0f10] p-4 font-mono text-xs leading-relaxed text-[#f4f4f8]">
              <code>{`<div data-as-seen-online="your-product"></div>\n<div data-as-seen-online-coupons="your-product"></div>\n<script src="https://as-seen-online.vercel.app/embed.js" async></script>`}</code>
            </pre>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e6e6ec] bg-white py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-[#7a7b7c]">
          <span>As Seen Online</span>
          <span>Powered by Oriane API</span>
        </div>
      </footer>
    </div>
  );
}
