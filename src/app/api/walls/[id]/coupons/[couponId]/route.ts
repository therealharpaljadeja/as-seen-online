import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteWallCoupon,
  getWallById,
  updateWallCouponFlags,
} from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; couponId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, couponId } = await context.params;
  const wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  const body = await req.json();
  await updateWallCouponFlags(wall.id, couponId, {
    hidden: typeof body.hidden === "boolean" ? body.hidden : undefined,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; couponId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, couponId } = await context.params;
  const wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  await deleteWallCoupon(wall.id, couponId);
  return NextResponse.json({ ok: true });
}
