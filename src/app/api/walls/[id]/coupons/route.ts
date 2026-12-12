import { NextResponse } from "next/server";
import { generateId, getCurrentUser } from "@/lib/auth";
import { addManualWallCoupon, getWallById, getWallCoupons } from "@/lib/db";
import type { Platform } from "@/lib/types";

const VALID_PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube"];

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

  const coupons = await getWallCoupons(wall.id, true);
  return NextResponse.json({ coupons });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim().toUpperCase();
    const profileHandle = String(body.profileHandle ?? "").trim().replace(/^@+/, "");
    const discountText = String(body.discountText ?? "").trim() || null;
    const watchUrl = String(body.watchUrl ?? "").trim() || null;
    const platform: Platform = VALID_PLATFORMS.includes(body.platform)
      ? body.platform
      : "tiktok";

    if (!code || code.length < 2) {
      return NextResponse.json(
        { error: "Coupon code is required." },
        { status: 400 }
      );
    }

    const coupon = await addManualWallCoupon({
      id: generateId("cpn"),
      wallId: wall.id,
      code,
      discountText,
      profileHandle: profileHandle || wall.productName.toLowerCase().replace(/\s+/g, ""),
      platform,
      watchUrl,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    console.error("Add coupon error:", err);
    return NextResponse.json({ error: "Failed to add coupon." }, { status: 500 });
  }
}
