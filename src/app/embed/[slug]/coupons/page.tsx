import { notFound } from "next/navigation";
import { CouponDropdown } from "@/components/CouponDropdown";
import { getWallBySlug, getWallCoupons } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EmbedCouponsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string; open?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const wall = await getWallBySlug(slug);
  if (!wall) notFound();

  const coupons = await getWallCoupons(wall.id, false);
  const theme =
    sp.theme === "dark" || sp.theme === "light" ? sp.theme : wall.theme;

  return (
    <div
      className={`min-h-screen p-3 ${
        theme === "dark" ? "bg-[#0B0B0C]" : "bg-transparent"
      }`}
    >
      <CouponDropdown
        coupons={coupons}
        productName={wall.productName}
        theme={theme}
        defaultOpen={sp.open === "true"}
      />
    </div>
  );
}
