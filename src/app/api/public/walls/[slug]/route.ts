import { NextResponse } from "next/server";
import { getWallBySlug, getWallCoupons, getWallVideos } from "@/lib/db";
import { dedupeCrossPlatformVideos } from "@/lib/oriane";
import type { PublicWallPayload } from "@/lib/types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Public embed endpoint — ALWAYS serves from the database cache.
 * Never triggers a fresh Oriane API request when visitors view an embedded wall.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const wall = await getWallBySlug(slug);

  if (!wall) {
    return NextResponse.json(
      { error: "Video wall not found" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  const [rawVideos, coupons] = await Promise.all([
    getWallVideos(wall.id, false),
    getWallCoupons(wall.id, false),
  ]);
  const videos = dedupeCrossPlatformVideos(rawVideos);

  const payload: PublicWallPayload = {
    wall: {
      slug: wall.slug,
      name: wall.name,
      productName: wall.productName,
      heading: wall.heading,
      subheading: wall.subheading,
      layout: wall.layout,
      theme: wall.theme,
      platforms: wall.platforms,
      cachedAt: wall.cachedAt,
    },
    videos: videos.map((v) => ({
      id: v.id,
      platform: v.platform,
      platformId: v.platformId,
      platformType: v.platformType,
      profileHandle: v.profileHandle,
      profileDisplayName: v.profileDisplayName,
      profilePictureUrl: v.profilePictureUrl,
      title: v.title,
      caption: v.caption,
      thumbnailUrl: v.thumbnailUrl,
      watchUrl: v.watchUrl,
      embedUrl: v.embedUrl,
      duration: v.duration,
      viewsCount: v.viewsCount,
      likesCount: v.likesCount,
      commentsCount: v.commentsCount,
      publishedAt: v.publishedAt,
      pinned: v.pinned,
    })),
    coupons: coupons.map((c) => ({
      id: c.id,
      code: c.code,
      discountText: c.discountText,
      profileHandle: c.profileHandle,
      profileDisplayName: c.profileDisplayName,
      profilePictureUrl: c.profilePictureUrl,
      platform: c.platform,
      watchUrl: c.watchUrl,
      sourceSnippet: c.sourceSnippet,
    })),
    meta: {
      cached: Boolean(wall.cachedAt),
      cachedAt: wall.cachedAt,
      videoCount: videos.length,
      couponCount: coupons.length,
      source: "database-cache",
    },
  };

  return NextResponse.json(payload, {
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      "X-Cache-Source": "database-cache",
    },
  });
}
