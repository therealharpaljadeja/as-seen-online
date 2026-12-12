import { headers } from "next/headers";
import { ShopifyAdminClient } from "@/components/ShopifyAdminClient";
import { getCurrentUser } from "@/lib/auth";
import { getWallCoupons, getWallVideos, listWallsByUser } from "@/lib/db";
import { dedupeCrossPlatformVideos } from "@/lib/oriane";

export const dynamic = "force-dynamic";

export default async function ShopifyAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ shop?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const walls = user ? await listWallsByUser(user.id) : [];

  const bundles = await Promise.all(
    walls.map(async (wall) => {
      const [rawVideos, coupons] = await Promise.all([
        getWallVideos(wall.id, true),
        getWallCoupons(wall.id, true),
      ]);
      return {
        wall,
        videos: dedupeCrossPlatformVideos(rawVideos),
        coupons,
      };
    })
  );

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "localhost:3000";
  const proto = hdrs.get("x-forwarded-proto") || "http";
  const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || `${proto}://${host}`).replace(
    /\/$/,
    ""
  );

  return (
    <ShopifyAdminClient
      bundles={bundles}
      appOrigin={appOrigin}
      initialShop={sp.shop || ""}
      isSignedIn={Boolean(user)}
    />
  );
}
