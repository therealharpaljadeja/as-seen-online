"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Play,
  X,
} from "lucide-react";
import {
  formatCompactNumber,
  formatDuration,
  formatRelativeDate,
} from "@/lib/format";
import type { Platform, WallLayout, WallTheme } from "@/lib/types";

export interface VideoWallItem {
  id: string;
  platform: Platform;
  platformId: string;
  platformType: string | null;
  profileHandle: string;
  profileDisplayName: string | null;
  profilePictureUrl: string | null;
  title: string | null;
  caption: string | null;
  thumbnailUrl: string | null;
  watchUrl: string;
  embedUrl: string;
  duration: number | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  publishedAt: string | null;
  pinned?: boolean;
}

interface VideoWallProps {
  heading: string;
  subheading?: string;
  layout: WallLayout;
  theme: WallTheme;
  videos: VideoWallItem[];
  compact?: boolean;
}

function PlatformIcon({
  platform,
  className = "h-3 w-3",
}: {
  platform: Platform;
  className?: string;
}) {
  if (platform === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    );
  }
  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function PlatformBadge({
  platform,
  dark,
}: {
  platform: Platform;
  dark: boolean;
}) {
  const label =
    platform === "tiktok"
      ? "TikTok"
      : platform === "instagram"
        ? "Instagram"
        : "YouTube";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tracking-tight ${
        dark
          ? "bg-white/15 text-white backdrop-blur-md"
          : "bg-black/65 text-white backdrop-blur-md"
      }`}
    >
      <PlatformIcon platform={platform} className="h-3 w-3" />
      {label}
    </span>
  );
}

export function VideoWall({
  heading,
  subheading,
  layout,
  theme,
  videos,
  compact = false,
}: VideoWallProps) {
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";

  const platformCounts = useMemo(() => {
    const counts: Record<Platform, number> = { tiktok: 0, instagram: 0, youtube: 0 };
    for (const v of videos) {
      counts[v.platform] = (counts[v.platform] || 0) + 1;
    }
    return counts;
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (platformFilter === "all") return videos;
    return videos.filter((v) => v.platform === platformFilter);
  }, [videos, platformFilter]);

  const activeVideo =
    activeIndex !== null && filteredVideos[activeIndex]
      ? filteredVideos[activeIndex]
      : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredVideos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredVideos.length) % filteredVideos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filteredVideos.length]);

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section
      className={`w-full rounded-2xl transition-colors ${
        compact ? "p-5" : "p-6 sm:p-8"
      } ${
        isDark
          ? "bg-[#0B0B0C] text-white"
          : "bg-white text-[#111111]"
      }`}
    >
      {/* Header + Platform Filter Pills */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {heading}
          </h2>
          {subheading && (
            <p
              className={`mt-1 text-sm ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              {subheading}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "tiktok", "instagram", "youtube"] as const).map((tab) => {
            const count = tab === "all" ? videos.length : platformCounts[tab];
            if (tab !== "all" && count === 0) return null;
            const active = platformFilter === tab;
            const label =
              tab === "all"
                ? "All"
                : tab === "tiktok"
                  ? "TikTok"
                  : tab === "instagram"
                    ? "Instagram"
                    : "YouTube";
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setPlatformFilter(tab);
                  setActiveIndex(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? isDark
                      ? "bg-white text-black"
                      : "bg-[#111111] text-white"
                    : isDark
                      ? "bg-white/8 text-neutral-300 hover:bg-white/14"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80"
                }`}
              >
                <span>{label}</span>
                <span className={active ? "opacity-70" : "opacity-55"}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty state */}
      {filteredVideos.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed py-14 text-center ${
            isDark
              ? "border-neutral-800 text-neutral-400"
              : "border-neutral-200 text-neutral-500"
          }`}
        >
          <p className="text-sm font-medium">No videos cached yet</p>
          <p className="mt-1 text-xs opacity-75">
            Run an Oriane search from the dashboard to populate this video wall.
          </p>
        </div>
      ) : layout === "carousel" ? (
        <div className="relative">
          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filteredVideos.map((video, idx) => (
              <div
                key={video.id}
                className="w-[240px] sm:w-[260px] shrink-0 snap-start"
              >
                <VideoCard
                  video={video}
                  isDark={isDark}
                  onClick={() => setActiveIndex(idx)}
                />
              </div>
            ))}
          </div>
          {filteredVideos.length > 3 && (
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous videos"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isDark
                    ? "border-neutral-800 bg-neutral-900 text-white hover:bg-neutral-800"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Next videos"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isDark
                    ? "border-neutral-800 bg-neutral-900 text-white hover:bg-neutral-800"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : layout === "masonry" ? (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
          {filteredVideos.map((video, idx) => (
            <div key={video.id} className="mb-4 break-inside-avoid">
              <VideoCard
                video={video}
                isDark={isDark}
                tall={idx % 3 === 0}
                onClick={() => setActiveIndex(idx)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredVideos.map((video, idx) => (
            <VideoCard
              key={video.id}
              video={video}
              isDark={isDark}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeVideo && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#111113] text-white shadow-2xl md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close video"
              className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Video Player */}
            <div className="relative flex min-h-[360px] flex-1 items-center justify-center bg-black md:min-h-[540px]">
              <iframe
                key={activeVideo.id}
                src={activeVideo.embedUrl}
                title={activeVideo.title || activeVideo.caption || activeVideo.profileHandle}
                className="h-full min-h-[360px] w-full border-0 md:min-h-[540px]"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Details Sidebar */}
            <div className="flex w-full flex-col justify-between border-t border-white/10 p-5 md:w-[320px] md:border-l md:border-t-0">
              <div className="space-y-4 overflow-y-auto pr-1">
                <div className="flex items-center gap-3">
                  {activeVideo.profilePictureUrl ? (
                    <img
                      src={activeVideo.profilePictureUrl}
                      alt={activeVideo.profileHandle}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-full object-cover bg-neutral-800"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-800 text-xs font-semibold uppercase">
                      {activeVideo.profileHandle.slice(0, 2)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {activeVideo.profileDisplayName || activeVideo.profileHandle}
                    </p>
                    <p className="truncate text-xs text-neutral-400">
                      @{activeVideo.profileHandle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <PlatformBadge platform={activeVideo.platform} dark />
                  {activeVideo.publishedAt && (
                    <span className="text-xs text-neutral-400">
                      {formatRelativeDate(activeVideo.publishedAt)}
                    </span>
                  )}
                </div>

                {(activeVideo.title || activeVideo.caption) && (
                  <p className="text-sm leading-relaxed text-neutral-200 whitespace-pre-line line-clamp-8">
                    {activeVideo.title || activeVideo.caption}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-white/5 p-3 text-center">
                  <div>
                    <p className="text-xs text-neutral-400">Views</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {formatCompactNumber(activeVideo.viewsCount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-400">Likes</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {formatCompactNumber(activeVideo.likesCount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-400">Comments</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {formatCompactNumber(activeVideo.commentsCount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                <a
                  href={activeVideo.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-black hover:bg-neutral-200 transition-colors"
                >
                  Open original
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {filteredVideos.length > 1 && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (activeIndex - 1 + filteredVideos.length) %
                            filteredVideos.length
                        )
                      }
                      aria-label="Previous video"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((activeIndex + 1) % filteredVideos.length)
                      }
                      aria-label="Next video"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function VideoCard({
  video,
  isDark,
  tall = false,
  onClick,
}: {
  video: VideoWallItem;
  isDark: boolean;
  tall?: boolean;
  onClick: () => void;
}) {
  const duration = formatDuration(video.duration);
  const summary = video.title || video.caption || "";
  const platformName =
    video.platform === "tiktok"
      ? "TikTok"
      : video.platform === "instagram"
        ? "Instagram"
        : "YouTube";

  return (
    <article className="group flex w-full flex-col">
      {/* Full-bleed rounded media (Sora-inspired) */}
      <button
        type="button"
        onClick={onClick}
        className={`relative w-full overflow-hidden rounded-2xl bg-neutral-900 text-left cursor-pointer ring-1 transition-all duration-200 ${
          tall ? "aspect-[3/5]" : "aspect-[9/14]"
        } ${
          isDark
            ? "ring-white/10 group-hover:ring-white/25"
            : "ring-black/5 group-hover:ring-black/15 group-hover:shadow-lg"
        }`}
      >
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={summary || `@${video.profileHandle}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-neutral-500">
            <Play className="h-8 w-8" />
          </div>
        )}

        {/* Smooth bottom scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {/* Subtle duration pill */}
        {duration && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
            {duration}
          </span>
        )}

        {/* Frosted minimal play button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-black shadow-lg backdrop-blur-md transition-all duration-200 group-hover:scale-110 group-hover:bg-white">
            <Play className="h-4 w-4 fill-current ml-0.5" />
          </div>
        </div>

        {/* Bottom Caption + Compact Stats */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
          {summary && (
            <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white/95">
              {summary}
            </p>
          )}
          <div className="mt-2 flex items-center gap-3 text-[11px] text-white/75">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {formatCompactNumber(video.viewsCount)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {formatCompactNumber(video.likesCount)}
            </span>
            {video.commentsCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3" />
                {formatCompactNumber(video.commentsCount)}
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Clean single-row footer below media: creator + direct link to original */}
      <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-center gap-2">
          {video.profilePictureUrl ? (
            <img
              src={video.profilePictureUrl}
              alt={video.profileHandle}
              referrerPolicy="no-referrer"
              className="h-6 w-6 shrink-0 rounded-full object-cover bg-neutral-200"
            />
          ) : (
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold uppercase ${
                isDark
                  ? "bg-white/10 text-neutral-200"
                  : "bg-neutral-100 text-neutral-700"
              }`}
            >
              {video.profileHandle.slice(0, 2)}
            </div>
          )}
          <span
            className={`truncate text-xs font-medium ${
              isDark ? "text-neutral-200" : "text-[#111111]"
            }`}
          >
            @{video.profileHandle}
          </span>
        </div>

        <a
          href={video.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Watch original on ${platformName}`}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-colors ${
            isDark
              ? "text-neutral-400 hover:bg-white/10 hover:text-white"
              : "text-neutral-500 hover:bg-neutral-100 hover:text-[#111111]"
          }`}
        >
          <PlatformIcon platform={video.platform} className="h-3 w-3" />
          <ExternalLink className="h-2.5 w-2.5 opacity-75" />
        </a>
      </div>
    </article>
  );
}
