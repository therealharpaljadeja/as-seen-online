import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getWallById,
  replaceOrianeWallCoupons,
  replaceWallVideos,
  updateWall,
} from "@/lib/db";
import { searchOrianeCoupons, searchOrianeVideos } from "@/lib/oriane";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  let wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  try {
    // Allow optional inline query updates when refreshing
    const body = await req.json().catch(() => ({}));
    if (body && typeof body === "object") {
      const patch: Parameters<typeof updateWall>[1] = {};
      if (typeof body.query === "string" && body.query.trim()) patch.query = body.query.trim();
      if (typeof body.contextTerms === "string") patch.contextTerms = body.contextTerms.trim();
      if (Array.isArray(body.platforms) && body.platforms.length > 0) {
        patch.platforms = body.platforms;
      }
      if (typeof body.positiveOnly === "boolean") patch.positiveOnly = body.positiveOnly;
      if (typeof body.maxVideos === "number") {
        patch.maxVideos = Math.min(Math.max(body.maxVideos, 3), 30);
      }
      if (Object.keys(patch).length > 0) {
        wall = (await updateWall(wall.id, patch)) ?? wall;
      }
    }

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

    const videos = await replaceWallVideos(wall.id, result.videos);
    const coupons = await replaceOrianeWallCoupons(wall.id, foundCoupons);
    const updatedWall = await getWallById(wall.id);

    return NextResponse.json({
      wall: updatedWall,
      videos,
      coupons,
      fallbackUsed: result.fallbackUsed,
    });
  } catch (err) {
    console.error("Refresh wall error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to refresh from Oriane." },
      { status: 500 }
    );
  }
}
