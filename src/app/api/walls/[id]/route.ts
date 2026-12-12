import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteWall, getWallById, getWallVideos, updateWall } from "@/lib/db";
import type { Platform, WallLayout, WallTheme } from "@/lib/types";

const VALID_PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube"];
const VALID_LAYOUTS: WallLayout[] = ["grid", "carousel", "masonry"];
const VALID_THEMES: WallTheme[] = ["light", "dark"];

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  const videos = await getWallVideos(wall.id, true);
  return NextResponse.json({ wall, videos });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await getWallById(id);
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  const body = await req.json();
  const patch: Parameters<typeof updateWall>[1] = {};

  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.productName === "string" && body.productName.trim()) {
    patch.productName = body.productName.trim();
  }
  if (typeof body.query === "string" && body.query.trim()) patch.query = body.query.trim();
  if (typeof body.contextTerms === "string") patch.contextTerms = body.contextTerms.trim();
  if (Array.isArray(body.platforms)) {
    const filtered = body.platforms.filter((p: unknown): p is Platform =>
      VALID_PLATFORMS.includes(p as Platform)
    );
    if (filtered.length > 0) patch.platforms = filtered;
  }
  if (typeof body.positiveOnly === "boolean") patch.positiveOnly = body.positiveOnly;
  if (typeof body.maxVideos === "number") {
    patch.maxVideos = Math.min(Math.max(body.maxVideos, 3), 30);
  }
  if (VALID_LAYOUTS.includes(body.layout)) patch.layout = body.layout;
  if (VALID_THEMES.includes(body.theme)) patch.theme = body.theme;
  if (typeof body.heading === "string") patch.heading = body.heading.trim();
  if (typeof body.subheading === "string") patch.subheading = body.subheading.trim();

  const updated = await updateWall(id, patch);
  return NextResponse.json({ wall: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await getWallById(id);
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  await deleteWall(id);
  return NextResponse.json({ ok: true });
}
