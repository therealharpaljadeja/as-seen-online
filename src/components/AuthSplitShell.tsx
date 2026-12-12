import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { PlatformIcon } from "@/components/PlatformIcon";
import type { Platform } from "@/lib/types";

interface AuthVideoTile {
  id: string;
  platform: Platform;
  handle: string;
  viewsLabel: string;
  thumbnailUrl: string;
  aspectClass: string;
}

const AUTH_VIDEO_TILES: AuthVideoTile[] = [
  {
    id: "auth-1",
    platform: "instagram",
    handle: "htx_studio",
    viewsLabel: "7.8M",
    thumbnailUrl: "/hero/video-1.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "auth-2",
    platform: "instagram",
    handle: "unboxtherapy",
    viewsLabel: "7.6M",
    thumbnailUrl: "/hero/video-2.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "auth-3",
    platform: "tiktok",
    handle: "martha30s",
    viewsLabel: "4.3M",
    thumbnailUrl: "/hero/video-3.webp",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "auth-4",
    platform: "tiktok",
    handle: "comfortfilmsss",
    viewsLabel: "4.2M",
    thumbnailUrl: "/hero/video-4.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "auth-5",
    platform: "tiktok",
    handle: "unboxtherapyofficial",
    viewsLabel: "3.8M",
    thumbnailUrl: "/hero/video-5.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "auth-6",
    platform: "tiktok",
    handle: "shervinshares",
    viewsLabel: "3.7M",
    thumbnailUrl: "/hero/video-6.webp",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "auth-7",
    platform: "instagram",
    handle: "paulstanleyd",
    viewsLabel: "3.6M",
    thumbnailUrl: "/hero/video-7.webp",
    aspectClass: "aspect-[9/13]",
  },
  {
    id: "auth-8",
    platform: "tiktok",
    handle: "thewellnessprocess",
    viewsLabel: "3.4M",
    thumbnailUrl: "/hero/video-8.webp",
    aspectClass: "aspect-[9/14]",
  },
  {
    id: "auth-9",
    platform: "tiktok",
    handle: "gadzhiimindset",
    viewsLabel: "3.2M",
    thumbnailUrl: "/hero/video-9.webp",
    aspectClass: "aspect-[4/5]",
  },
];

const VIDEO_COLUMNS: AuthVideoTile[][] = [[], [], []];
AUTH_VIDEO_TILES.forEach((tile, idx) => {
  VIDEO_COLUMNS[idx % 3].push(tile);
});

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-[#f9f4f2] text-[#2d2c2b] lg:grid-cols-2">
      {/* Left side: Brand + Sign up / Sign in component */}
      <div className="flex flex-col items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#2d2c2b]"
            >
              <BrandIcon size={28} />
              <span>As Seen Online</span>
            </Link>
          </div>
          {children}
        </div>
      </div>

      {/* Right side: Full-height scrolling creator video wall */}
      <div
        aria-hidden="true"
        className="relative hidden h-screen overflow-hidden border-l border-[#e2ded9] bg-white px-4 lg:sticky lg:top-0 lg:block"
      >
        <div className="grid h-full grid-cols-3 gap-3">
          {VIDEO_COLUMNS.map((col, colIdx) => {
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
                      className={`relative overflow-hidden rounded-xl border border-[#e2ded9] bg-[#0e0f10] shadow-[0_5px_25px_rgba(38,42,62,0.06)] ${tile.aspectClass}`}
                    >
                      <img
                        src={tile.thumbnailUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f10]/85 via-black/10 to-black/15" />

                      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#0e0f10]/70 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                        <PlatformIcon
                          platform={tile.platform}
                          className="h-3 w-3"
                        />
                      </div>

                      <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 text-[11px] text-white">
                        <span className="truncate font-medium">
                          @{tile.handle}
                        </span>
                        <span className="shrink-0 text-[10px] font-medium text-[#ffce00] tabular-nums">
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

        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/90 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 to-transparent" />
      </div>
    </div>
  );
}
