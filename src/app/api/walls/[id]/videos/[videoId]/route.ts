import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getWallById, updateWallVideoFlags } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; videoId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, videoId } = await context.params;
  const wall = await getWallById(id);
  if (!wall || wall.userId !== user.id) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  const body = await req.json();
  await updateWallVideoFlags(id, videoId, {
    hidden: typeof body.hidden === "boolean" ? body.hidden : undefined,
    pinned: typeof body.pinned === "boolean" ? body.pinned : undefined,
  });

  return NextResponse.json({ ok: true });
}
