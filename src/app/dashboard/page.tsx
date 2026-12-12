import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import { getCurrentUser } from "@/lib/auth";
import { getWallCoupons, getWallVideos, listWallsByUser } from "@/lib/db";
import { dedupeCrossPlatformVideos } from "@/lib/oriane";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "localhost:3000";
  const proto = hdrs.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const appOrigin = process.env.NEXT_PUBLIC_APP_URL || `${proto}://${host}`;

  const walls = await listWallsByUser(user.id);
  const initialWalls = await Promise.all(
    walls.map(async (wall) => {
      const [rawVideos, coupons] = await Promise.all([
        getWallVideos(wall.id, true),
        getWallCoupons(wall.id, true),
      ]);
      const videos = dedupeCrossPlatformVideos(rawVideos);
      return {
        wall,
        videos,
        coupons,
      };
    })
  );

  return <DashboardClient user={user} initialWalls={initialWalls} appOrigin={appOrigin} />;
}
