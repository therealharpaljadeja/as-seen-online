import { NextResponse } from "next/server";
import { generateId, getCurrentUser, slugify } from "@/lib/auth";
import {
  createWall,
  getWallById,
  getWallBySlug,
  getWallCoupons,
  getWallVideos,
  listWallsByUser,
  replaceOrianeWallCoupons,
  replaceWallVideos,
} from "@/lib/db";
import { searchOrianeCoupons, searchOrianeVideos } from "@/lib/oriane";
import type {
  Platform,
  WallCoupon,
  WallLayout,
  WallTheme,
  WallVideo,
} from "@/lib/types";

const VALID_PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube"];
const VALID_LAYOUTS: WallLayout[] = ["grid", "carousel", "masonry"];
const VALID_THEMES: WallTheme[] = ["light", "dark"];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const walls = await listWallsByUser(user.id);
  const enriched = await Promise.all(
    walls.map(async (wall) => {
      const videos = await getWallVideos(wall.id, true);
      const visibleCount = videos.filter((v) => !v.hidden).length;
      return {
        ...wall,
        totalVideos: videos.length,
        visibleVideos: visibleCount,
      };
    })
  );

  return NextResponse.json({ walls: enriched });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const productName = String(body.productName ?? body.name ?? "").trim();
    const name = String(body.name ?? productName).trim();
    const query = String(body.query ?? productName).trim();
    const contextTerms = String(body.contextTerms ?? "").trim();

    if (!productName || !query) {
      return NextResponse.json(
        { error: "Product name and search query are required." },
        { status: 400 }
      );
    }

    const rawPlatforms: unknown[] = Array.isArray(body.platforms)
      ? body.platforms
      : VALID_PLATFORMS;
    const platforms = rawPlatforms.filter((p): p is Platform =>
      VALID_PLATFORMS.includes(p as Platform)
    );
    if (platforms.length === 0) {
      platforms.push(...VALID_PLATFORMS);
    }

    const layout: WallLayout = VALID_LAYOUTS.includes(body.layout)
      ? body.layout
      : "masonry";
    const theme: WallTheme = VALID_THEMES.includes(body.theme)
      ? body.theme
      : "light";
    const positiveOnly = body.positiveOnly !== false;
    const maxVideos = Math.min(Math.max(Number(body.maxVideos) || 12, 3), 30);
    const heading = String(body.heading ?? `As Seen Online`).trim() || "As Seen Online";
    const subheading =
      String(
        body.subheading ?? `Real creators sharing their ${productName} experience`
      ).trim();

    let slug = slugify(String(body.slug ?? productName));
    if (await getWallBySlug(slug)) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const wall = await createWall({
      id: generateId("wal"),
      userId: user.id,
      slug,
      name,
      productName,
      query,
      contextTerms,
      platforms,
      positiveOnly,
      maxVideos,
      layout,
      theme,
      heading,
      subheading,
    });

    let videos: WallVideo[] = [];
    let coupons: WallCoupon[] = [];
    let searchWarning: string | null = null;
    try {
      const [result, foundCoupons] = await Promise.all([
        searchOrianeVideos({
          wallId: wall.id,
          query: wall.query,
          contextTerms: wall.contextTerms,
          platforms: wall.platforms,
          positiveOnly: wall.positiveOnly,
          limit: wall.maxVideos,
        }),
        searchOrianeCoupons({
          wallId: wall.id,
          query: wall.query,
          platforms: wall.platforms,
        }),
      ]);
      videos = await replaceWallVideos(wall.id, result.videos);
      coupons = await replaceOrianeWallCoupons(wall.id, foundCoupons);
      if (result.fallbackUsed) {
        searchWarning =
          "Few videos had sentiment scores — broadened search to include matching reviews.";
      }
    } catch (searchErr) {
      searchWarning =
        searchErr instanceof Error ? searchErr.message : "Oriane search failed.";
      coupons = await getWallCoupons(wall.id, true);
    }

    const updatedWall = (await getWallById(wall.id)) ?? wall;

    return NextResponse.json(
      { wall: updatedWall, videos, coupons, searchWarning },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create wall error:", err);
    return NextResponse.json({ error: "Failed to create wall." }, { status: 500 });
  }
}
