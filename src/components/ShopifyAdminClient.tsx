"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import "@shopify/polaris-tokens/css/styles.css";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Film,
  Home,
  LayoutDashboard,
  Play,
  Search,
  Settings,
  ShoppingBag,
  Tag,
} from "kubai-icons-react/line";
import { CouponDropdown } from "@/components/CouponDropdown";
import { PlatformIcon } from "@/components/PlatformIcon";
import {
  PolarisBadge,
  PolarisButton,
  PolarisCard,
} from "@/components/PolarisUI";
import { VideoWall } from "@/components/VideoWall";
import type { Wall, WallCoupon, WallVideo } from "@/lib/types";

export interface ShopifyWallBundle {
  wall: Wall;
  videos: WallVideo[];
  coupons: WallCoupon[];
}

type ShopifySection = "overview" | "blocks" | "walls";

export function ShopifyAdminClient({
  bundles,
  appOrigin,
  initialShop,
  isSignedIn,
}: {
  bundles: ShopifyWallBundle[];
  appOrigin: string;
  initialShop: string;
  isSignedIn: boolean;
}) {
  const [section, setSection] = useState<ShopifySection>("overview");
  const [shopDomain, setShopDomain] = useState(initialShop || "");
  const [selectedWallId, setSelectedWallId] = useState<string>(
    bundles[0]?.wall.id ?? ""
  );
  const [setupOpen, setSetupOpen] = useState(true);
  const [expandedStep, setExpandedStep] = useState<number>(
    bundles.length > 0 ? 2 : 1
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const selected = useMemo(
    () => bundles.find((b) => b.wall.id === selectedWallId) ?? bundles[0] ?? null,
    [bundles, selectedWallId]
  );

  const filteredBundles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bundles;
    return bundles.filter(
      (b) =>
        b.wall.productName.toLowerCase().includes(q) ||
        b.wall.slug.toLowerCase().includes(q)
    );
  }, [bundles, searchQuery]);

  const normalizedShop = shopDomain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");

  const isValidMyShopifyDomain = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(
    normalizedShop
  );

  const themeEditorUrl = isValidMyShopifyDomain
    ? `https://${normalizedShop}/admin/themes/current/editor?template=product`
    : "https://admin.shopify.com";

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  const totalVideos = bundles.reduce(
    (sum, b) => sum + b.videos.filter((v) => !v.hidden).length,
    0
  );
  const totalCoupons = bundles.reduce(
    (sum, b) => sum + b.coupons.filter((c) => !c.hidden).length,
    0
  );

  const visibleVideos = selected
    ? selected.videos.filter((v) => !v.hidden)
    : [];
  const visibleCoupons = selected
    ? selected.coupons.filter((c) => !c.hidden)
    : [];

  return (
    <div
      className="min-h-screen bg-[#F1F1F1] text-[#303030]"
      style={
        {
          fontFamily: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
          "--p-font-family-sans":
            '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
          "--p-border-radius-200": "8px",
          "--p-border-radius-300": "12px",
        } as React.CSSProperties
      }
    >
      {/* Shopify Admin Top Bar (matches admin.shopify.com) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 bg-[#1A1A1A] px-4 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#95BF47] text-[#1A1A1A]">
            <ShoppingBag size={15} strokeWidth={2.2} />
          </span>
          <span className="text-sm font-semibold tracking-tight">Shopify</span>
          <span className="hidden rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-neutral-300 sm:inline">
            Apps · As Seen Online
          </span>
        </div>

        <div className="relative hidden max-w-md flex-1 md:block">
          <Search
            size={14}
            strokeWidth={1.9}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search synced product walls or slugs..."
            className="w-full rounded-lg border border-white/10 bg-[#303030] py-1.5 pl-8 pr-3 text-xs text-white placeholder-neutral-400 outline-none focus:border-white/25"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard"
            className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-white/15"
          >
            Open Full Dashboard
          </Link>
          <div className="flex items-center gap-2 rounded-lg bg-[#303030] px-2.5 py-1">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#29E239] text-[10px] font-bold text-[#1A1A1A]">
              MS
            </span>
            <span className="hidden max-w-[140px] truncate text-xs font-medium text-neutral-100 sm:inline">
              {normalizedShop || "My Store"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Shopify Admin 2-Column Shell */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* Left Polaris Navigation Sidebar (#EBEBEB) */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 flex-col justify-between border-r border-[#E3E3E3] bg-[#EBEBEB] p-3 lg:flex">
          <div className="space-y-4">
            <div className="space-y-0.5">
              {(
                [
                  { id: "overview", label: "Overview", icon: Home },
                  { id: "blocks", label: "Theme App Blocks", icon: LayoutDashboard },
                  {
                    id: "walls",
                    label: `Product Walls (${bundles.length})`,
                    icon: Film,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-white text-[#1A1A1A] shadow-[0_1px_0_rgba(0,0,0,0.06)]"
                        : "text-[#4A4A4A] hover:bg-black/[0.04] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <Icon size={15} strokeWidth={1.8} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-black/[0.06] pt-3">
              <p className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#616161]">
                Storefront Extension
              </p>
              <a
                href={themeEditorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4A4A4A] transition-colors hover:bg-black/[0.04] hover:text-[#1A1A1A]"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag size={14} strokeWidth={1.8} />
                  Theme Editor
                </span>
                <ExternalLink size={12} strokeWidth={1.8} />
              </a>
            </div>
          </div>

          <div className="rounded-lg border border-[#DCDCDC] bg-white/80 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#303030]">
                Oriane Cache
              </span>
              <PolarisBadge tone="success" dot>
                Active
              </PolarisBadge>
            </div>
            <p className="mt-1 text-[11px] text-[#616161]">
              0 Oriane API calls on storefront page loads.
            </p>
          </div>
        </aside>

        {/* Main Polaris Content Area */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-4xl space-y-5">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold tracking-tight text-[#1A1A1A]">
                    As Seen Online
                  </h1>
                  <PolarisBadge tone="success" dot>
                    Online Store 2.0
                  </PolarisBadge>
                </div>
                <p className="mt-0.5 text-xs text-[#616161]">
                  Drag-and-drop Creator Video Wall &amp; Creator Coupon Codes
                  App Blocks for your Shopify product pages.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <PolarisButton
                  variant="secondary"
                  href={themeEditorUrl}
                  target="_blank"
                >
                  Open Theme Editor
                  <ExternalLink size={13} strokeWidth={1.8} />
                </PolarisButton>
                <PolarisButton variant="primary" href="/dashboard">
                  Manage Walls
                </PolarisButton>
              </div>
            </div>

            {/* KPI Strip (Polaris Metric Card) */}
            <PolarisCard padding="p-0">
              <div className="grid grid-cols-1 divide-y divide-[#EBEBEB] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <p className="text-xs font-medium text-[#616161]">
                    Synced Product Walls
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#1A1A1A]">
                    {bundles.length}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#616161]">
                    Cached Creator Videos
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#1A1A1A]">
                    {totalVideos}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#616161]">
                    Creator Coupon Codes
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#1A1A1A]">
                    {totalCoupons}
                  </p>
                </div>
              </div>
            </PolarisCard>

            {/* Polaris Setup Guide Card (modeled on admin.shopify.com Home) */}
            {section === "overview" && (
              <PolarisCard padding="p-0">
                <button
                  type="button"
                  onClick={() => setSetupOpen((v) => !v)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left cursor-pointer"
                >
                  <div>
                    <h2 className="text-sm font-semibold text-[#1A1A1A]">
                      Setup guide
                    </h2>
                    <p className="mt-0.5 text-xs text-[#616161]">
                      Install both App Blocks onto your Shopify product template
                      without editing theme code.
                    </p>
                  </div>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.8}
                    className={`text-[#616161] transition-transform ${
                      setupOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {setupOpen && (
                  <div className="border-t border-[#EBEBEB] px-3 py-2">
                    {[
                      {
                        step: 1,
                        done: bundles.length > 0,
                        title: "Sync a product wall with Oriane",
                        body: isSignedIn
                          ? `${bundles.length} wall${bundles.length === 1 ? "" : "s"} cached and ready for Shopify storefronts.`
                          : "Sign in to your As Seen Online dashboard to create a cached Oriane video wall.",
                        ctaLabel: isSignedIn
                          ? "Create another wall"
                          : "Sign in to Dashboard",
                        ctaHref: isSignedIn ? "/dashboard" : "/login",
                      },
                      {
                        step: 2,
                        done: false,
                        title: "Add the Video Wall App Block in Theme Editor",
                        body: "In Shopify Admin → Online Store → Themes → Customize → Product template → Add block → Apps → As Seen Online Video Wall, then paste your App URL and Wall Slug.",
                        ctaLabel: "Open Theme Editor",
                        ctaHref: themeEditorUrl,
                        external: true,
                      },
                      {
                        step: 3,
                        done: false,
                        title: "Add Creator Coupon Codes below Add to Cart",
                        body: "Add the Creator Coupon Codes App Block right beneath your Buy Buttons so shoppers can expand and copy verified creator codes.",
                        ctaLabel: "View App Block settings",
                        onClick: () => setSection("blocks"),
                      },
                    ].map((item) => {
                      const isExpanded = expandedStep === item.step;
                      return (
                        <div
                          key={item.step}
                          className={`rounded-lg transition-colors ${
                            isExpanded ? "bg-[#F7F7F7]" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedStep(item.step)}
                            className="flex w-full items-center gap-3 px-3 py-2.5 text-left cursor-pointer"
                          >
                            {item.done ? (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1A1A] text-white">
                                <Check size={12} strokeWidth={2.5} />
                              </span>
                            ) : (
                              <span className="h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-[#8A8A8A]" />
                            )}
                            <span className="text-xs font-medium text-[#1A1A1A]">
                              {item.title}
                            </span>
                            {item.step === 2 && (
                              <PolarisBadge tone="info">
                                Theme App Extension
                              </PolarisBadge>
                            )}
                          </button>

                          {isExpanded && (
                            <div className="pb-3 pl-11 pr-4">
                              <p className="text-xs leading-relaxed text-[#616161]">
                                {item.body}
                              </p>
                              <div className="mt-3">
                                {item.onClick ? (
                                  <PolarisButton
                                    variant="primary"
                                    onClick={item.onClick}
                                  >
                                    {item.ctaLabel}
                                  </PolarisButton>
                                ) : (
                                  <PolarisButton
                                    variant="primary"
                                    href={item.ctaHref}
                                    target={item.external ? "_blank" : undefined}
                                  >
                                    {item.ctaLabel}
                                  </PolarisButton>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </PolarisCard>
            )}

            {/* Theme App Blocks Card (modeled on admin.shopify.com Policies nested list) */}
            {(section === "overview" || section === "blocks") && (
              <PolarisCard>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#1A1A1A]">
                      Theme App Extension blocks
                    </h2>
                    <p className="mt-0.5 text-xs text-[#616161]">
                      Shipped in{" "}
                      <code className="rounded bg-[#F1F1F1] px-1.5 py-0.5 font-mono text-[11px]">
                        shopify-app/extensions/as-seen-online-blocks
                      </code>{" "}
                      — paste these values into Shopify Theme Editor.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={shopDomain}
                      onChange={(e) => setShopDomain(e.target.value)}
                      placeholder="your-store.myshopify.com"
                      aria-label="Shopify store domain"
                      className="w-52 rounded-lg border border-[#D4D4D4] bg-white px-2.5 py-1 text-xs text-[#303030] outline-none focus:border-[#303030]"
                    />
                  </div>
                </div>

                {/* App URL Copy Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EBEBEB] bg-[#FAFAFA] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#616161]">
                      App URL (paste into block settings)
                    </p>
                    <p className="truncate font-mono text-xs font-medium text-[#1A1A1A]">
                      {appOrigin}
                    </p>
                  </div>
                  <PolarisButton
                    variant="secondary"
                    onClick={() => copyValue("origin", appOrigin)}
                  >
                    {copiedKey === "origin" ? (
                      <>
                        <Check size={12} strokeWidth={2.2} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={12} strokeWidth={1.8} /> Copy URL
                      </>
                    )}
                  </PolarisButton>
                </div>

                {/* Nested Polaris List Rows */}
                <div className="mt-3 overflow-hidden rounded-lg border border-[#E3E3E3] divide-y divide-[#EBEBEB]">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAFAFA]">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F1F1] text-[#303030]">
                        <Play size={14} strokeWidth={1.9} />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">
                          As Seen Online Video Wall
                        </p>
                        <p className="text-[11px] text-[#616161]">
                          blocks/video-wall.liquid · Pinterest masonry from
                          TikTok, Instagram &amp; YouTube
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <PolarisBadge tone="success" dot>
                        Ready
                      </PolarisBadge>
                      <ChevronRight
                        size={14}
                        strokeWidth={1.8}
                        className="text-[#8A8A8A]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAFAFA]">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F1F1] text-[#303030]">
                        <Tag size={14} strokeWidth={1.9} />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">
                          Creator Coupon Codes Dropdown
                        </p>
                        <p className="text-[11px] text-[#616161]">
                          blocks/creator-coupons.liquid · Collapsible dropdown
                          with one-click copy
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <PolarisBadge tone="success" dot>
                        Ready
                      </PolarisBadge>
                      <ChevronRight
                        size={14}
                        strokeWidth={1.8}
                        className="text-[#8A8A8A]"
                      />
                    </div>
                  </div>
                </div>
              </PolarisCard>
            )}

            {/* Synced Product Walls Table */}
            <PolarisCard padding="p-0">
              <div className="flex items-center justify-between border-b border-[#EBEBEB] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1A1A]">
                    Product walls &amp; slugs
                  </h2>
                  <p className="mt-0.5 text-xs text-[#616161]">
                    Select a wall to preview its Shopify App Blocks or copy its
                    slug for the Theme Editor.
                  </p>
                </div>
                <PolarisButton variant="secondary" href="/dashboard">
                  <Settings size={13} strokeWidth={1.8} />
                  Configure in Dashboard
                </PolarisButton>
              </div>

              {filteredBundles.length === 0 ? (
                <div className="px-5 py-10 text-center text-xs text-[#616161]">
                  {isSignedIn
                    ? "No product walls match your search."
                    : "Sign in to view your synced product walls."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#EBEBEB] bg-[#F7F7F7] text-[#616161]">
                      <tr>
                        <th className="px-5 py-2.5 font-medium">Product</th>
                        <th className="px-4 py-2.5 font-medium">Wall Slug</th>
                        <th className="px-4 py-2.5 font-medium">Platforms</th>
                        <th className="px-4 py-2.5 font-medium">Cached</th>
                        <th className="px-5 py-2.5 text-right font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBEBEB]">
                      {filteredBundles.map((b) => {
                        const isSel = selected?.wall.id === b.wall.id;
                        const vCount = b.videos.filter((v) => !v.hidden).length;
                        const cCount = b.coupons.filter((c) => !c.hidden).length;
                        return (
                          <tr
                            key={b.wall.id}
                            onClick={() => setSelectedWallId(b.wall.id)}
                            className={`cursor-pointer transition-colors ${
                              isSel ? "bg-[#F7F7F7]" : "hover:bg-[#FAFAFA]"
                            }`}
                          >
                            <td className="px-5 py-3">
                              <button
                                type="button"
                                onClick={() => setSelectedWallId(b.wall.id)}
                                aria-pressed={isSel}
                                className="text-left font-semibold text-[#1A1A1A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#303030] cursor-pointer"
                              >
                                {b.wall.productName}
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <code className="rounded-md bg-[#F1F1F1] px-2 py-0.5 font-mono text-[11px] text-[#303030]">
                                {b.wall.slug}
                              </code>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                {b.wall.platforms.map((p) => (
                                  <span
                                    key={p}
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E3E3E3] bg-white text-[#303030]"
                                    title={p}
                                  >
                                    <PlatformIcon
                                      platform={p}
                                      className="h-3.5 w-3.5"
                                    />
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <PolarisBadge tone="neutral">
                                  {vCount} {vCount === 1 ? "video" : "videos"}
                                </PolarisBadge>
                                <PolarisBadge
                                  tone={cCount > 0 ? "success" : "neutral"}
                                  dot={cCount > 0}
                                >
                                  {cCount} {cCount === 1 ? "code" : "codes"}
                                </PolarisBadge>
                              </div>
                            </td>
                            <td
                              className="px-5 py-3 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <PolarisButton
                                variant="secondary"
                                onClick={() =>
                                  copyValue(`slug-${b.wall.id}`, b.wall.slug)
                                }
                              >
                                {copiedKey === `slug-${b.wall.id}` ? (
                                  <>
                                    <Check size={12} strokeWidth={2.2} /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} strokeWidth={1.8} /> Copy
                                    Slug
                                  </>
                                )}
                              </PolarisButton>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </PolarisCard>

            {/* Live Shopify Block Preview */}
            {selected && (
              <PolarisCard>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#1A1A1A]">
                      Live App Block preview — {selected.wall.productName}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#616161]">
                      How both blocks render inside your Shopify Online Store
                      2.0 theme.
                    </p>
                  </div>
                  <PolarisBadge tone="info">
                    slug: {selected.wall.slug}
                  </PolarisBadge>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
                      1. Creator Coupon Codes Block (below Add to Cart)
                    </p>
                    <div className="max-w-lg">
                      <CouponDropdown
                        coupons={visibleCoupons}
                        productName={selected.wall.productName}
                        theme={selected.wall.theme}
                        defaultOpen
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
                      2. Creator Video Wall Block (product reviews section)
                    </p>
                    <VideoWall
                      heading={selected.wall.heading}
                      subheading={selected.wall.subheading}
                      layout={selected.wall.layout}
                      theme={selected.wall.theme}
                      videos={visibleVideos}
                      compact
                    />
                  </div>
                </div>
              </PolarisCard>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
