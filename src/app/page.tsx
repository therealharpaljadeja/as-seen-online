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
    gradient: "from-[#072720] via-[#061a1c] to-[#000a1e]",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-2",
    platform: "instagram",
    handle: "minimal.tech",
    viewsLabel: "189K",
    thumbnailUrl: null,
    gradient: "from-[#133b32] via-[#061a1c] to-[#02090a]",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-3",
    platform: "youtube",
    handle: "smarthomesolver",
    viewsLabel: "620K",
    thumbnailUrl: null,
    gradient: "from-[#072720] via-[#0b332a] to-[#02090a]",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "fb-4",
    platform: "tiktok",
    handle: "unboxdaily",
    viewsLabel: "294K",
    thumbnailUrl: null,
    gradient: "from-[#000a1e] via-[#061a1c] to-[#072720]",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-5",
    platform: "youtube",
    handle: "techwithalex",
    viewsLabel: "518K",
    thumbnailUrl: null,
    gradient: "from-[#061a1c] via-[#133b32] to-[#02090a]",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-6",
    platform: "instagram",
    handle: "studiogear",
    viewsLabel: "145K",
    thumbnailUrl: null,
    gradient: "from-[#072720] via-[#000a1e] to-[#061a1c]",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "fb-7",
    platform: "tiktok",
    handle: "everydaycarry",
    viewsLabel: "338K",
    thumbnailUrl: null,
    gradient: "from-[#061a1c] via-[#072720] to-[#133b32]",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "fb-8",
    platform: "instagram",
    handle: "homeofficehq",
    viewsLabel: "207K",
    thumbnailUrl: null,
    gradient: "from-[#000a1e] via-[#072720] to-[#02090a]",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "fb-9",
    platform: "youtube",
    handle: "creatorreviews",
    viewsLabel: "890K",
    thumbnailUrl: null,
    gradient: "from-[#133b32] via-[#061a1c] to-[#000a1e]",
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

  // 3 staggered columns for the right-hand video wall loop
  const videoColumns: HeroVideoTile[][] = [[], [], []];
  videoTiles.forEach((tile, idx) => {
    videoColumns[idx % 3].push(tile);
  });

  const leftReviewsColA = LEGACY_TEXT_REVIEWS.filter((_, i) => i % 2 === 0);
  const leftReviewsColB = LEGACY_TEXT_REVIEWS.filter((_, i) => i % 2 === 1);

  return (
    <div className="flex min-h-screen flex-col bg-[#02090a] text-white">
      {/* Shopify Midnight Greenhouse Header (#072720) */}
      <header className="sticky top-0 z-30 border-b border-[#1e2c31] bg-[#072720]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#133b32] bg-[#061a1c] text-[#36f4a4]">
              <Play size={13} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>

          <nav className="flex items-center gap-2">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-medium text-[#02090a] transition-colors hover:bg-neutral-200"
              >
                Open dashboard
                <ArrowRight size={13} strokeWidth={2} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#99b3ad] transition-colors hover:bg-white/5 hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-medium text-[#02090a] transition-colors hover:bg-neutral-200"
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
        {/* Full-Bleed Animated Split-Screen Hero: 30s Text Reviews Loop (Left) vs. 30s Creator Video Wall Loop (Right) */}
        <section className="relative h-[700px] lg:h-[calc(100vh-3.5rem)] min-h-[640px] w-full overflow-hidden border-b border-[#1e2c31]">
          {/* Decorative Non-Interactive Split Scrolling Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-1 md:grid-cols-2 select-none"
          >
            {/* LEFT HALF — Muted 30s Scrolling Legacy Text Reviews */}
            <div className="relative h-full overflow-hidden bg-[#02090a] px-6 sm:px-10">
              {/* Top corner badge */}
              <div className="absolute left-6 top-5 z-10 sm:left-10">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#1e2c31] bg-[#061a1c]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9797a2] backdrop-blur-md">
                  Old · Text Reviews
                </span>
              </div>

              <div className="grid h-full grid-cols-1 gap-3 pt-12 sm:grid-cols-2 opacity-60">
                {/* Column A: 30s scroll up */}
                <div className="overflow-hidden">
                  <div className="hero-marquee-up flex flex-col gap-3">
                    {[...leftReviewsColA, ...leftReviewsColA].map((rev, i) => (
                      <div
                        key={`a-${i}`}
                        className="rounded-xl border border-[#1e2c31]/80 bg-[#061a1c] p-4"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#71717a]">
                          <span className="tracking-widest text-[#71717a]">
                            ★★★★★
                          </span>
                          <span>{rev.date}</span>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#a1a1aa]">
                          {rev.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#71717a]">
                          {rev.body}
                        </p>
                        <p className="mt-2.5 text-[10px] font-medium text-[#71717a]">
                          — {rev.author}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column B: 30s scroll down */}
                <div className="hidden overflow-hidden sm:block">
                  <div className="hero-marquee-down flex flex-col gap-3">
                    {[...leftReviewsColB, ...leftReviewsColB].map((rev, i) => (
                      <div
                        key={`b-${i}`}
                        className="rounded-xl border border-[#1e2c31]/80 bg-[#061a1c] p-4"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#71717a]">
                          <span className="tracking-widest text-[#71717a]">
                            ★★★★★
                          </span>
                          <span>{rev.date}</span>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#a1a1aa]">
                          {rev.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#71717a]">
                          {rev.body}
                        </p>
                        <p className="mt-2.5 text-[10px] font-medium text-[#71717a]">
                          — {rev.author}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top & bottom edge fades */}
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#02090a] to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#02090a] to-transparent" />
            </div>

            {/* RIGHT HALF — Vibrant 30s Scrolling Creator Video Wall */}
            <div className="relative hidden h-full overflow-hidden bg-[#02090a] px-6 sm:px-8 md:block">
              {/* Top corner badge with Shopify Mint spark */}
              <div className="absolute right-6 top-5 z-10 sm:right-8">
                <span className="inline-flex items-center gap-2 rounded-md border border-[#133b32] bg-[#072720]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#36f4a4]" />
                  <span>New · Creator Videos</span>
                  <span className="inline-flex items-center gap-1 text-[#36f4a4]">
                    <PlatformIcon platform="tiktok" className="h-3 w-3" />
                    <PlatformIcon platform="instagram" className="h-3 w-3" />
                    <PlatformIcon platform="youtube" className="h-3 w-3" />
                  </span>
                </span>
              </div>

              <div className="grid h-full grid-cols-3 gap-3 pt-4">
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
                        {[...col, ...col].map((tile, idx) => (
                          <div
                            key={`${tile.id}-${idx}`}
                            className={`relative overflow-hidden rounded-xl border border-[#1e2c31] bg-gradient-to-br ${tile.gradient} ${tile.aspectClass}`}
                          >
                            {tile.thumbnailUrl && (
                              <img
                                src={tile.thumbnailUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#02090a]/85 via-black/10 to-black/20" />

                            {/* Top-left platform badge */}
                            <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#02090a]/65 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md">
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
                              <span className="shrink-0 text-[10px] text-[#36f4a4] tabular-nums">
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
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#02090a] to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#02090a] to-transparent" />
            </div>
          </div>

          {/* Crisp Center Split Divider */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[#1e2c31] md:block"
          />

          {/* Centered Floating Raised Showcase Sign-Up Card (#072720 + #133b32 inset edge) */}
          <div className="relative z-20 flex h-full items-center justify-center px-4 py-12">
            <div className="w-full max-w-[460px] rounded-xl border border-[#133b32] bg-[#072720]/95 p-7 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.6),inset_0_1px_0_#133b32] backdrop-blur-md">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#133b32] bg-[#061a1c] px-2.5 py-1 text-[11px] font-medium text-[#36f4a4]">
                <Sparkles size={12} strokeWidth={1.9} />
                <span>Replace text reviews</span>
                <span className="text-[#1e2c31]">·</span>
                <span className="inline-flex items-center gap-1.5 text-white">
                  <PlatformIcon platform="tiktok" className="h-3 w-3" />
                  <PlatformIcon platform="instagram" className="h-3 w-3" />
                  <PlatformIcon platform="youtube" className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-[34px] sm:leading-[1.12]">
                Replace text reviews with real creator videos.
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#99b3ad]">
                Shoppers scroll past generic 5-star text blocks. Search TikTok,
                Instagram, and YouTube with Oriane, cache authentic product
                videos once, and embed a Pinterest-style video wall and creator
                coupon dropdown on any storefront.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-[#02090a] transition-colors hover:bg-neutral-200"
                >
                  {user ? "Open your dashboard" : "Create free account"}
                  <ArrowRight size={15} strokeWidth={2} />
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-transparent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#36f4a4] hover:text-[#36f4a4]"
                  >
                    Sign in
                  </Link>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#1e2c31] pt-4 text-[11px] text-[#99b3ad]">
                <span className="inline-flex items-center gap-1.5">
                  <Zap size={12} strokeWidth={2} className="text-[#36f4a4]" />0
                  Oriane calls per visitor
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe
                    size={12}
                    strokeWidth={1.9}
                    className="text-[#36f4a4]"
                  />
                  Shopify &amp; any HTML site
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Feature & Embed Section (#02090a canvas, #061a1c cards, #1e2c31 borders) */}
        <section className="mx-auto max-w-5xl px-6 py-20">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#1e2c31] bg-[#061a1c] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#133b32] bg-[#072720] text-[#36f4a4]">
                <Sparkles size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-white">
                Oriane Video Discovery
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#99b3ad]">
                Search captions, transcripts, and hashtags across TikTok,
                Instagram, and YouTube with automatic cross-platform
                deduplication.
              </p>
            </div>

            <div className="rounded-xl border border-[#1e2c31] bg-[#061a1c] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#133b32] bg-[#072720] text-[#36f4a4]">
                <Tag size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-white">
                Creator Coupon Dropdown
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#99b3ad]">
                Automatically surface verified creator promo codes from captions
                and embed a collapsible one-click copy dropdown below Add to
                Cart.
              </p>
            </div>

            <div className="rounded-xl border border-[#1e2c31] bg-[#061a1c] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#133b32] bg-[#072720] text-[#36f4a4]">
                <DatabaseCheck size={17} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight text-white">
                Cached Once, Served Fast
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#99b3ad]">
                Persisted in Postgres and delivered in an isolated Shadow DOM.
                Shopper loads never trigger live Oriane API requests.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-[#1e2c31] bg-[#061a1c] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2c31] pb-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-white">
                <Code size={14} strokeWidth={1.8} className="text-[#36f4a4]" />
                <span>Universal HTML Embed</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#133b32] bg-[#072720] px-2 py-0.5 text-[11px] font-medium text-[#36f4a4]">
                <Zap size={11} strokeWidth={2} />
                Two lines of HTML
              </span>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-lg border border-[#1e2c31] bg-[#000a1e] p-4 font-mono text-xs leading-relaxed text-[#99b3ad]">
              <code>{`<div data-as-seen-online="your-product"></div>\n<div data-as-seen-online-coupons="your-product"></div>\n<script src="https://as-seen-online.vercel.app/embed.js" async></script>`}</code>
            </pre>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1e2c31] py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-[#9797a2]">
          <span>As Seen Online</span>
          <span>Powered by Oriane API</span>
        </div>
      </footer>
    </div>
  );
}
