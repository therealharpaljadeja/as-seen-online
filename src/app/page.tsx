import Link from "next/link";
import {
  ArrowRight,
  Code,
  DatabaseCheck,
  Globe,
  Play,
  Sparkles,
  Tag,
  Zap,
} from "kubai-icons-react/line";
import { PlatformIcon } from "@/components/PlatformIcon";
import { getCurrentUser } from "@/lib/auth";
import { getSamplePublicVideos } from "@/lib/db";
import { formatCompactNumber } from "@/lib/format";
import { dedupeCrossPlatformVideos } from "@/lib/oriane";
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
];

interface HeroVideoTile {
  id: string;
  platform: Platform;
  handle: string;
  viewsLabel: string;
  thumbnailUrl: string | null;
  gradient: string;
  aspectClass: string;
}

const FALLBACK_VIDEO_TILES: HeroVideoTile[] = [
  {
    id: "fb-1",
    platform: "tiktok",
    handle: "desksetups",
    viewsLabel: "412K",
    thumbnailUrl: null,
    gradient: "from-slate-900 via-indigo-950 to-sky-900",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-2",
    platform: "instagram",
    handle: "minimal.tech",
    viewsLabel: "189K",
    thumbnailUrl: null,
    gradient: "from-zinc-900 via-rose-950 to-amber-900",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-3",
    platform: "youtube",
    handle: "smarthomesolver",
    viewsLabel: "620K",
    thumbnailUrl: null,
    gradient: "from-neutral-900 via-emerald-950 to-teal-900",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "fb-4",
    platform: "tiktok",
    handle: "unboxdaily",
    viewsLabel: "294K",
    thumbnailUrl: null,
    gradient: "from-stone-900 via-orange-950 to-yellow-900",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-5",
    platform: "youtube",
    handle: "techwithalex",
    viewsLabel: "518K",
    thumbnailUrl: null,
    gradient: "from-neutral-950 via-violet-950 to-fuchsia-950",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-6",
    platform: "instagram",
    handle: "studiogear",
    viewsLabel: "145K",
    thumbnailUrl: null,
    gradient: "from-slate-950 via-cyan-950 to-blue-900",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-7",
    platform: "tiktok",
    handle: "everydaycarry",
    viewsLabel: "338K",
    thumbnailUrl: null,
    gradient: "from-zinc-900 via-emerald-900 to-lime-950",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "fb-8",
    platform: "instagram",
    handle: "homeofficehq",
    viewsLabel: "207K",
    thumbnailUrl: null,
    gradient: "from-neutral-900 via-amber-950 to-stone-800",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-9",
    platform: "youtube",
    handle: "creatorreviews",
    viewsLabel: "890K",
    thumbnailUrl: null,
    gradient: "from-slate-900 via-purple-950 to-indigo-900",
    aspectClass: "aspect-[4/5]",
  },
];

const ASPECT_CYCLE = ["aspect-[9/14]", "aspect-[4/5]", "aspect-[9/13]"];

export default async function HomePage() {
  const [user, rawSampleVideos] = await Promise.all([
    getCurrentUser(),
    getSamplePublicVideos(14),
  ]);

  const deduped = dedupeCrossPlatformVideos(rawSampleVideos);

  const videoTiles: HeroVideoTile[] = FALLBACK_VIDEO_TILES.map((fb, idx) => {
    const real = deduped[idx];
    if (!real) return fb;
    return {
      id: real.id,
      platform: real.platform,
      handle: real.profileHandle,
      viewsLabel: formatCompactNumber(real.viewsCount),
      thumbnailUrl: real.thumbnailUrl,
      gradient: fb.gradient,
      aspectClass: ASPECT_CYCLE[idx % ASPECT_CYCLE.length],
    };
  });

  // 3 staggered columns for the right-hand video wall background
  const videoColumns: HeroVideoTile[][] = [[], [], []];
  videoTiles.forEach((tile, idx) => {
    videoColumns[idx % 3].push(tile);
  });

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      {/* Translucent Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
              >
                Open dashboard
                <ArrowRight size={13} strokeWidth={2} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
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
        {/* Full-Bleed Split-Screen Hero: Legacy Text Reviews (Left) vs. Real Creator Videos (Right) */}
        <section className="relative min-h-[680px] lg:min-h-[calc(100vh-3.5rem)] w-full overflow-hidden border-b border-black/[0.07]">
          {/* Decorative Non-Interactive Split Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-1 md:grid-cols-2 select-none"
          >
            {/* LEFT HALF — Muted Legacy Text Reviews */}
            <div className="relative overflow-hidden bg-[#F5F5F4] px-6 py-10 sm:px-10">
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.07] bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Old · Text Reviews
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 opacity-70 grayscale">
                {LEGACY_TEXT_REVIEWS.map((rev, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-black/[0.06] bg-white/90 p-4"
                  >
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span className="tracking-widest text-neutral-400">
                        ★★★★★
                      </span>
                      <span>{rev.date}</span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-neutral-600">
                      {rev.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
                      {rev.body}
                    </p>
                    <p className="mt-2.5 text-[10px] font-medium text-neutral-400">
                      — {rev.author}
                    </p>
                  </div>
                ))}
              </div>

              {/* Soft vignette fade toward bottom & center */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#F5F5F4]/25 to-[#F5F5F4]" />
            </div>

            {/* RIGHT HALF — Vibrant Creator Video Wall from TikTok, Instagram & YouTube */}
            <div className="relative hidden overflow-hidden bg-[#0E0E10] px-6 py-10 sm:px-8 md:block">
              <div className="relative z-10 mb-5 flex items-center justify-end">
                <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
                  <span>New · Creator Videos</span>
                  <span className="inline-flex items-center gap-1 text-white">
                    <PlatformIcon platform="tiktok" className="h-3 w-3" />
                    <PlatformIcon platform="instagram" className="h-3 w-3" />
                    <PlatformIcon platform="youtube" className="h-3 w-3" />
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {videoColumns.map((col, colIdx) => (
                  <div
                    key={colIdx}
                    className={`flex flex-col gap-3 ${
                      colIdx === 1 ? "-mt-5" : colIdx === 2 ? "mt-3" : ""
                    }`}
                  >
                    {col.map((tile) => (
                      <div
                        key={tile.id}
                        className={`relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${tile.gradient} ${tile.aspectClass}`}
                      >
                        {tile.thumbnailUrl && (
                          <img
                            src={tile.thumbnailUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />

                        {/* Top-left platform badge */}
                        <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                          <PlatformIcon
                            platform={tile.platform}
                            className="h-3 w-3"
                          />
                        </div>

                        {/* Center play button indicator */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30">
                            <Play size={14} strokeWidth={2.2} />
                          </span>
                        </div>

                        {/* Bottom creator social overlay */}
                        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 text-[11px] text-white">
                          <span className="truncate font-medium">
                            @{tile.handle}
                          </span>
                          <span className="shrink-0 text-[10px] text-white/75 tabular-nums">
                            {tile.viewsLabel}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Subtle bottom gradient for clean section transition */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0E0E10] to-transparent" />
            </div>
          </div>

          {/* Crisp Center Split Divider */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-black/15 md:block"
          />

          {/* Centered Floating Sign-Up & Value-Prop Card */}
          <div className="relative z-20 flex min-h-[680px] lg:min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-16">
            <div className="w-full max-w-[460px] rounded-xl border border-black/[0.1] bg-white/95 p-7 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.18)] backdrop-blur-md">
              <div className="inline-flex items-center gap-2 rounded-lg border border-black/[0.08] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-medium text-neutral-600">
                <Sparkles size={12} strokeWidth={1.9} />
                <span>Replace text reviews</span>
                <span className="text-neutral-300">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#111111]">
                  <PlatformIcon platform="tiktok" className="h-3 w-3" />
                  <PlatformIcon platform="instagram" className="h-3 w-3" />
                  <PlatformIcon platform="youtube" className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#111111] sm:text-[34px] sm:leading-[1.12]">
                Replace text reviews with real creator videos.
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                Nobody trusts generic 5-star text blocks anymore. Search TikTok,
                Instagram, and YouTube with Oriane, cache authentic product
                videos once, and embed a Pinterest-style video wall and creator
                coupon dropdown on any storefront.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
                >
                  {user ? "Open your dashboard" : "Create free account"}
                  <ArrowRight size={15} strokeWidth={2} />
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-lg border border-black/[0.1] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#FAFAFA]"
                  >
                    Sign in
                  </Link>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-black/[0.06] pt-4 text-[11px] text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <Zap size={12} strokeWidth={2} className="text-[#111111]" />0
                  Oriane calls per visitor
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe size={12} strokeWidth={1.9} className="text-[#111111]" />
                  Shopify &amp; any HTML site
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Compact Feature & Embed Section */}
        <section className="mx-auto max-w-5xl px-6 py-20">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-black/[0.07] bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-[#111111]">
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

            <div className="rounded-xl border border-black/[0.07] bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-[#111111]">
                <Tag size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                Creator Coupon Dropdown
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Automatically surface verified creator promo codes from captions
                and embed a collapsible one-click copy dropdown below Add to
                Cart.
              </p>
            </div>

            <div className="rounded-xl border border-black/[0.07] bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-[#111111]">
                <DatabaseCheck size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                Cached Once, Served Fast
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                Persisted in Postgres and delivered in an isolated Shadow DOM.
                Shopper loads never trigger live Oriane API requests.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-black/[0.08] bg-[#FAFAFA] p-2">
            <div className="rounded-xl border border-black/[0.06] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-600">
                  <Code size={14} strokeWidth={1.8} />
                  <span>Universal HTML Embed</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                  <Zap size={11} strokeWidth={2} />
                  Two lines of HTML
                </span>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-lg bg-[#111113] p-4 font-mono text-xs leading-relaxed text-neutral-200">
                <code>{`<div data-as-seen-online="your-product"></div>\n<div data-as-seen-online-coupons="your-product"></div>\n<script src="https://as-seen-online.vercel.app/embed.js" async></script>`}</code>
              </pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.06] py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-neutral-400">
          <span>As Seen Online</span>
          <span>Powered by Oriane API</span>
        </div>
      </footer>
    </div>
  );
}
