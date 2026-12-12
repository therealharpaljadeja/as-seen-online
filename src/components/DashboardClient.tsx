"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Code,
  Columns,
  Copy,
  DatabaseCheck,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Grid,
  Layers,
  LayoutDashboard,
  Loader,
  Moon,
  Pin,
  Play,
  Plus,
  Settings,
  ShoppingBag,
  Sun,
  Sync,
  Tag,
  Trash,
  X,
} from "kubai-icons-react/line";
import { CouponDropdown } from "@/components/CouponDropdown";
import { DashboardAccountFooter } from "@/components/DashboardAccountFooter";
import { PlatformIcon, platformLabel } from "@/components/PlatformIcon";
import { VideoWall } from "@/components/VideoWall";
import { formatCompactNumber, formatRelativeDate } from "@/lib/format";
import type {
  Platform,
  User,
  Wall,
  WallCoupon,
  WallLayout,
  WallTheme,
  WallVideo,
} from "@/lib/types";

interface WallBundle {
  wall: Wall;
  videos: WallVideo[];
  coupons: WallCoupon[];
}

type TabKey = "preview" | "curate" | "coupons" | "embed" | "settings";

const ALL_PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube"];

export function DashboardClient({
  user,
  initialWalls,
  appOrigin,
}: {
  user: User;
  initialWalls: WallBundle[];
  appOrigin: string;
}) {
  const router = useRouter();
  const [bundles, setBundles] = useState<WallBundle[]>(initialWalls);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialWalls[0]?.wall.id ?? null
  );
  const [creating, setCreating] = useState(initialWalls.length === 0);
  const [activeTab, setActiveTab] = useState<TabKey>("preview");
  const origin = appOrigin;

  // Create form state
  const [newProduct, setNewProduct] = useState("");
  const [newQuery, setNewQuery] = useState("");
  const [newContext, setNewContext] = useState("");
  const [newPlatforms, setNewPlatforms] = useState<Platform[]>([
    "tiktok",
    "instagram",
    "youtube",
  ]);
  const [newPositiveOnly, setNewPositiveOnly] = useState(true);
  const [newMaxVideos, setNewMaxVideos] = useState(12);
  const [newLayout, setNewLayout] = useState<WallLayout>("masonry");
  const [newTheme, setNewTheme] = useState<WallTheme>("light");
  const [newHeading, setNewHeading] = useState("As Seen Online");
  const [newSubheading, setNewSubheading] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3800);
    return () => clearTimeout(t);
  }, [notice]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Manual coupon add state
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState("");
  const [couponHandle, setCouponHandle] = useState("");
  const [couponPlatform, setCouponPlatform] = useState<Platform>("tiktok");
  const [couponWatchUrl, setCouponWatchUrl] = useState("");
  const [addingCoupon, setAddingCoupon] = useState(false);

  // Settings form state (synced with selected wall)
  const selected = useMemo(
    () => bundles.find((b) => b.wall.id === selectedId) ?? null,
    [bundles, selectedId]
  );

  const firstWall = initialWalls[0]?.wall;
  const [editQuery, setEditQuery] = useState(firstWall?.query ?? "");
  const [editContext, setEditContext] = useState(firstWall?.contextTerms ?? "");
  const [editHeading, setEditHeading] = useState(firstWall?.heading ?? "");
  const [editSubheading, setEditSubheading] = useState(firstWall?.subheading ?? "");
  const [editPlatforms, setEditPlatforms] = useState<Platform[]>(
    firstWall?.platforms ?? ALL_PLATFORMS
  );
  const [editPositiveOnly, setEditPositiveOnly] = useState(
    firstWall?.positiveOnly ?? true
  );
  const [editMaxVideos, setEditMaxVideos] = useState(firstWall?.maxVideos ?? 12);

  function syncSettingsFromWall(wall: Wall) {
    setEditQuery(wall.query);
    setEditContext(wall.contextTerms);
    setEditHeading(wall.heading);
    setEditSubheading(wall.subheading);
    setEditPlatforms(wall.platforms);
    setEditPositiveOnly(wall.positiveOnly);
    setEditMaxVideos(wall.maxVideos);
  }

  function togglePlatformIn(list: Platform[], p: Platform): Platform[] {
    if (list.includes(p)) {
      return list.length > 1 ? list.filter((x) => x !== p) : list;
    }
    return [...list, p];
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleCreateWall(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/walls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProduct.trim(),
          productName: newProduct.trim(),
          query: newQuery.trim() || newProduct.trim(),
          contextTerms: newContext.trim(),
          platforms: newPlatforms,
          positiveOnly: newPositiveOnly,
          maxVideos: newMaxVideos,
          layout: newLayout,
          theme: newTheme,
          heading: newHeading.trim() || "As Seen Online",
          subheading:
            newSubheading.trim() ||
            `Real people sharing their ${newProduct.trim()} experience`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create wall.");
        setSubmitting(false);
        return;
      }

      const created: WallBundle = {
        wall: data.wall,
        videos: data.videos || [],
        coupons: data.coupons || [],
      };
      setBundles((prev) => [created, ...prev]);
      setSelectedId(created.wall.id);
      syncSettingsFromWall(created.wall);
      setCreating(false);
      setActiveTab("preview");
      setNewProduct("");
      setNewQuery("");
      setNewContext("");
      setNewSubheading("");
      if (data.searchWarning) {
        setNotice(data.searchWarning);
      } else {
        setNotice(
          `Cached ${created.videos.length} videos from Oriane. Visitors now load from cache.`
        );
      }
    } catch {
      setError("Network error while creating wall.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRefreshOriane(wallId: string) {
    setError(null);
    setNotice(null);
    setRefreshing(true);
    try {
      const res = await fetch(`/api/walls/${wallId}/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to refresh from Oriane.");
        return;
      }
      setBundles((prev) =>
        prev.map((b) =>
          b.wall.id === wallId
            ? {
                wall: data.wall,
                videos: data.videos || [],
                coupons: data.coupons || b.coupons,
              }
            : b
        )
      );
      setNotice(
        `Refreshed cache with ${(data.videos || []).length} videos and ${(data.coupons || []).length} creator coupon codes from Oriane.`
      );
    } catch {
      setError("Network error while refreshing.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleQuickAppearance(
    wallId: string,
    patch: { layout?: WallLayout; theme?: WallTheme }
  ) {
    setBundles((prev) =>
      prev.map((b) =>
        b.wall.id === wallId ? { ...b, wall: { ...b.wall, ...patch } } : b
      )
    );
    await fetch(`/api/walls/${wallId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function handleSaveSettings(refreshAfter: boolean) {
    if (!selected) return;
    setError(null);
    setNotice(null);
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/walls/${selected.wall.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: editQuery,
          contextTerms: editContext,
          heading: editHeading,
          subheading: editSubheading,
          platforms: editPlatforms,
          positiveOnly: editPositiveOnly,
          maxVideos: editMaxVideos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save settings.");
        return;
      }
      setBundles((prev) =>
        prev.map((b) =>
          b.wall.id === selected.wall.id ? { ...b, wall: data.wall } : b
        )
      );
      if (refreshAfter) {
        await handleRefreshOriane(selected.wall.id);
      } else {
        setNotice("Settings saved.");
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleToggleVideo(
    wallId: string,
    videoId: string,
    patch: { hidden?: boolean; pinned?: boolean }
  ) {
    setBundles((prev) =>
      prev.map((b) => {
        if (b.wall.id !== wallId) return b;
        const updated = b.videos
          .map((v) => (v.id === videoId ? { ...v, ...patch } : v))
          .sort((a, b2) => {
            if (a.pinned !== b2.pinned) return a.pinned ? -1 : 1;
            return a.position - b2.position;
          });
        return { ...b, videos: updated };
      })
    );
    await fetch(`/api/walls/${wallId}/videos/${videoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function handleAddCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !couponCode.trim()) return;
    setAddingCoupon(true);
    setError(null);
    try {
      const res = await fetch(`/api/walls/${selected.wall.id}/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim(),
          discountText: couponDiscount.trim() || null,
          profileHandle: couponHandle.trim(),
          platform: couponPlatform,
          watchUrl: couponWatchUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add coupon code.");
        return;
      }
      setBundles((prev) =>
        prev.map((b) =>
          b.wall.id === selected.wall.id
            ? { ...b, coupons: [data.coupon, ...b.coupons] }
            : b
        )
      );
      setCouponCode("");
      setCouponDiscount("");
      setCouponHandle("");
      setCouponWatchUrl("");
      setNotice(`Added creator code ${data.coupon.code}.`);
    } finally {
      setAddingCoupon(false);
    }
  }

  async function handleToggleCoupon(
    wallId: string,
    couponId: string,
    hidden: boolean
  ) {
    setBundles((prev) =>
      prev.map((b) =>
        b.wall.id === wallId
          ? {
              ...b,
              coupons: b.coupons.map((c) =>
                c.id === couponId ? { ...c, hidden } : c
              ),
            }
          : b
      )
    );
    await fetch(`/api/walls/${wallId}/coupons/${couponId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden }),
    });
  }

  async function handleDeleteCoupon(wallId: string, couponId: string) {
    setBundles((prev) =>
      prev.map((b) =>
        b.wall.id === wallId
          ? { ...b, coupons: b.coupons.filter((c) => c.id !== couponId) }
          : b
      )
    );
    await fetch(`/api/walls/${wallId}/coupons/${couponId}`, {
      method: "DELETE",
    });
  }

  async function handleDeleteWall(wallId: string) {
    await fetch(`/api/walls/${wallId}`, { method: "DELETE" });
    const next = bundles.filter((b) => b.wall.id !== wallId);
    setBundles(next);
    if (selectedId === wallId) {
      setSelectedId(next[0]?.wall.id ?? null);
      if (next.length === 0) setCreating(true);
    }
  }

  function copySnippet(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  const visibleVideos = useMemo(
    () => (selected ? selected.videos.filter((v) => !v.hidden) : []),
    [selected]
  );

  const visibleCoupons = useMemo(
    () => (selected ? selected.coupons.filter((c) => !c.hidden) : []),
    [selected]
  );

  const scriptSnippet = selected
    ? `<div data-as-seen-online="${selected.wall.slug}"></div>\n<script src="${origin}/embed.js" async></script>`
    : "";

  const couponSnippet = selected
    ? `<div data-as-seen-online-coupons="${selected.wall.slug}"></div>\n<script src="${origin}/embed.js" async></script>`
    : "";

  const iframeSnippet = selected
    ? `<iframe\n  src="${origin}/embed/${selected.wall.slug}"\n  title="${selected.wall.heading}"\n  style="width:100%;min-height:680px;border:0;border-radius:16px;"\n  loading="lazy"\n></iframe>`
    : "";

  const reactSnippet = selected
    ? `import { useEffect } from "react";\n\nexport function ReviewVideoWall() {\n  useEffect(() => {\n    const s = document.createElement("script");\n    s.src = "${origin}/embed.js";\n    s.async = true;\n    document.body.appendChild(s);\n    return () => { s.remove(); };\n  }, []);\n\n  return <div data-as-seen-online="${selected.wall.slug}" />;\n}`
    : "";

  return (
    <div className="flex min-h-screen bg-[#f9f4f2] text-[#2d2c2b]">
      {/* Left Sidebar (Headspace Pure White rail on Page Cream canvas) */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col justify-between border-r border-[#e2ded9] bg-white p-4">
        <div>
          <Link
            href="/"
            className="flex items-center gap-2.5 px-2 py-1.5 text-sm font-semibold tracking-tight text-[#2d2c2b]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f47d31] text-white">
              <Play size={12} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setError(null);
              setNotice(null);
            }}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0061ef] px-3 py-2 text-xs font-medium text-white shadow-[0_2px_0_rgba(65,61,69,0.18)] transition-colors hover:bg-[#0052cc] cursor-pointer"
          >
            <Plus size={14} strokeWidth={2} />
            New Video Wall
          </button>

          <div className="mt-6">
            <p className="px-2.5 text-[11px] font-medium uppercase tracking-wider text-[#63605d]">
              Your Walls
            </p>
            <div className="mt-2 space-y-1">
              {bundles.length === 0 ? (
                <p className="px-2.5 py-2 text-xs text-[#63605d]">
                  No video walls yet
                </p>
              ) : (
                bundles.map(({ wall, videos }) => {
                  const active = !creating && selectedId === wall.id;
                  const shown = videos.filter((v) => !v.hidden).length;
                  return (
                    <button
                      key={wall.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(wall.id);
                        syncSettingsFromWall(wall);
                        setCreating(false);
                        setError(null);
                        setNotice(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-all cursor-pointer ${
                        active
                          ? "bg-[#2d2c2b] font-medium text-white shadow-[0_2px_0_rgba(65,61,69,0.2)]"
                          : "text-[#44423f] hover:bg-[#f9f4f2] hover:text-[#2d2c2b]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffce00]" />
                        )}
                        <span className="truncate">{wall.name}</span>
                      </span>
                      <span
                        className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-[#f9f4f2] text-[#63605d]"
                        }`}
                      >
                        {shown}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-6 border-t border-[#e2ded9] pt-4">
            <p className="px-2.5 text-[11px] font-medium uppercase tracking-wider text-[#63605d]">
              Integrations
            </p>
            <Link
              href="/shopify"
              className="mt-2 flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[#44423f] transition-colors hover:bg-[#f9f4f2] hover:text-[#2d2c2b]"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag size={14} strokeWidth={1.8} />
                Shopify App
              </span>
              <span className="rounded-md bg-[#ffce00] px-1.5 py-0.5 text-[10px] font-semibold text-[#2d2c2b]">
                OS 2.0
              </span>
            </Link>
          </div>
        </div>

        <div className="border-t border-[#e2ded9] pt-3.5">
          <DashboardAccountFooter
            user={user}
            onFallbackSignOut={handleSignOut}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {creating || !selected ? (
          <div className="mx-auto max-w-2xl px-8 py-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  Create a Video Wall
                </h1>
                <p className="mt-1 text-sm text-neutral-500">
                  Search TikTok, Instagram, and YouTube via Oriane and cache the
                  results for fast embedding.
                </p>
              </div>
              {bundles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg border border-[#e2ded9] px-3 py-1.5 text-xs text-neutral-600 hover:bg-[#f9f4f2] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <form
              onSubmit={handleCreateWall}
              className="mt-8 space-y-5 rounded-xl border border-black/[0.07] bg-white p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newProduct}
                    onChange={(e) => setNewProduct(e.target.value)}
                    placeholder="e.g. TRMNL X"
                    className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Wall Heading
                  </label>
                  <input
                    type="text"
                    value={newHeading}
                    onChange={(e) => setNewHeading(e.target.value)}
                    placeholder="As Seen Online"
                    className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700">
                  Oriane Search Query (brand / product terms, comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={newQuery}
                  onChange={(e) => setNewQuery(e.target.value)}
                  placeholder="e.g. trmnl, trmnl x"
                  className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700">
                  Context Keywords (optional — narrows results to relevant reviews)
                </label>
                <input
                  type="text"
                  value={newContext}
                  onChange={(e) => setNewContext(e.target.value)}
                  placeholder="e.g. e-ink, display, dashboard, desk, smart home"
                  className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700">
                  Subheading (optional)
                </label>
                <input
                  type="text"
                  value={newSubheading}
                  onChange={(e) => setNewSubheading(e.target.value)}
                  placeholder="Real creators sharing their experience"
                  className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Platforms
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ALL_PLATFORMS.map((p) => {
                      const active = newPlatforms.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setNewPlatforms((prev) => togglePlatformIn(prev, p))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? "border-[#0061ef] bg-[#0061ef] text-white"
                              : "border-black/[0.09] bg-white text-neutral-600 hover:bg-[#f9f4f2]"
                          }`}
                        >
                          <PlatformIcon platform={p} className="h-3 w-3" />
                          {platformLabel(p)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Max Cached Videos
                  </label>
                  <select
                    value={newMaxVideos}
                    onChange={(e) => setNewMaxVideos(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#e2ded9] bg-white px-3 py-2 text-sm outline-none focus:border-[#0061ef]"
                  >
                    {[6, 12, 18, 24].map((n) => (
                      <option key={n} value={n}>
                        Up to {n} videos
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Layout
                  </label>
                  <div className="mt-2 flex gap-2">
                    {(["masonry", "grid", "carousel"] as WallLayout[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setNewLayout(l)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          newLayout === l
                            ? "border-[#0061ef] bg-[#0061ef] text-white"
                            : "border-[#e2ded9] text-neutral-600 hover:bg-[#f9f4f2]"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Theme
                  </label>
                  <div className="mt-2 flex gap-2">
                    {(["light", "dark"] as WallTheme[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewTheme(t)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          newTheme === t
                            ? "border-[#0061ef] bg-[#0061ef] text-white"
                            : "border-[#e2ded9] text-neutral-600 hover:bg-[#f9f4f2]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPositiveOnly}
                  onChange={(e) => setNewPositiveOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 accent-[#111111]"
                />
                Prefer positive sentiment reviews (auto-broadens if few transcripts are scored)
              </label>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061ef] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0052cc] disabled:opacity-50 cursor-pointer"
              >
                {submitting && <Loader size={15} strokeWidth={2} className="animate-spin" />}
                {submitting
                  ? "Searching Oriane & caching videos..."
                  : "Search Oriane & Create Wall"}
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Unified Sticky Workspace Header (Pro SaaS: Title + Inline Meta + Actions + Integrated Tabs) */}
            <header className="sticky top-0 z-20 border-b border-[#e2ded9] bg-white">
              <div className="mx-auto max-w-6xl px-8 pt-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-lg font-semibold tracking-tight text-[#2d2c2b]">
                        {selected.wall.name}
                      </h1>
                      <span className="rounded-md border border-[#e2ded9] bg-[#f9f4f2] px-2 py-0.5 font-mono text-[11px] text-[#63605d]">
                        {selected.wall.slug}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Cached
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#63605d]">
                      <span className="inline-flex items-center gap-1">
                        <Film size={12} strokeWidth={1.8} />
                        <strong className="font-medium text-[#2d2c2b] tabular-nums">
                          {visibleVideos.length}
                        </strong>
                        <span>/ {selected.videos.length} videos</span>
                      </span>
                      <span className="text-[#c6c1b9]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} strokeWidth={1.8} />
                        <span>
                          {selected.wall.cachedAt
                            ? `Synced ${formatRelativeDate(selected.wall.cachedAt)}`
                            : "Not synced yet"}
                        </span>
                      </span>
                      <span className="text-[#c6c1b9]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <DatabaseCheck size={12} strokeWidth={1.8} className="text-emerald-600" />
                        <span>0 Oriane calls/visit</span>
                      </span>
                      <span className="hidden text-[#c6c1b9] lg:inline">·</span>
                      <span className="hidden truncate max-w-xs lg:inline" title={selected.wall.query}>
                        Query: <span className="text-[#2d2c2b]">{selected.wall.query}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/embed/${selected.wall.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2ded9] bg-white px-3 py-1.5 text-xs font-medium text-[#44423f] transition-colors hover:bg-[#f9f4f2] hover:text-[#2d2c2b]"
                    >
                      Open standalone
                      <ExternalLink size={13} strokeWidth={1.8} />
                    </a>
                    <button
                      type="button"
                      disabled={refreshing}
                      onClick={() => handleRefreshOriane(selected.wall.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0061ef] px-3 py-1.5 text-xs font-medium text-white shadow-[0_2px_0_rgba(65,61,69,0.18)] transition-colors hover:bg-[#0052cc] disabled:opacity-50 cursor-pointer"
                    >
                      <Sync
                        size={13}
                        strokeWidth={2}
                        className={refreshing ? "animate-spin" : ""}
                      />
                      {refreshing ? "Refreshing..." : "Refresh from Oriane"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWall(selected.wall.id)}
                      aria-label="Delete wall"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ded9] text-[#63605d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash size={14} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                {/* Single-Level Integrated Workspace Tabs */}
                <nav className="mt-4 -mb-px flex items-center gap-1 overflow-x-auto">
                  {(
                    [
                      { id: "preview", label: "Preview", icon: LayoutDashboard },
                      { id: "curate", label: "Curate Videos", icon: Film },
                      {
                        id: "coupons",
                        label: "Coupons",
                        count: visibleCoupons.length,
                        icon: Tag,
                      },
                      { id: "embed", label: "Embed Code", icon: Code },
                      { id: "settings", label: "Query & Settings", icon: Settings },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#2d2c2b] text-[#2d2c2b]"
                            : "border-transparent text-[#63605d] hover:text-[#2d2c2b]"
                        }`}
                      >
                        <Icon size={13.5} strokeWidth={1.8} />
                        <span>{tab.label}</span>
                        {"count" in tab && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                              active
                                ? "bg-[#2d2c2b] text-white"
                                : "bg-[#f9f4f2] text-[#63605d]"
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </header>

            {/* Tab Content on Warm Page Cream Canvas */}
            <div className="mx-auto max-w-6xl px-8 py-6">
              {activeTab === "preview" && (
                <div className="overflow-hidden rounded-xl border border-[#e2ded9] bg-white shadow-[0_1px_3px_rgba(45,44,43,0.05)]">
                  {/* Integrated Preview Frame Chrome (No nested floating tab rows) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ded9] bg-[#f9f4f2]/80 px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#63605d]">
                      <span className="h-2 w-2 rounded-full bg-[#f47d31]" />
                      <span className="font-medium text-[#2d2c2b]">Live Embed Preview</span>
                      <span className="hidden text-[#c6c1b9] sm:inline">·</span>
                      <span className="hidden text-[11px] sm:inline">
                        Changes auto-save to Shopify & embeds
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-[#e2ded9] bg-white p-0.5 text-[11px]">
                        {(["masonry", "grid", "carousel"] as WallLayout[]).map(
                          (l) => (
                            <button
                              key={l}
                              type="button"
                              onClick={() =>
                                handleQuickAppearance(selected.wall.id, {
                                  layout: l,
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 capitalize transition-colors cursor-pointer ${
                                selected.wall.layout === l
                                  ? "bg-[#2d2c2b] font-medium text-white"
                                  : "text-[#63605d] hover:text-[#2d2c2b]"
                              }`}
                            >
                              {l === "masonry" ? (
                                <Columns size={11.5} strokeWidth={1.8} />
                              ) : l === "grid" ? (
                                <Grid size={11.5} strokeWidth={1.8} />
                              ) : (
                                <Layers size={11.5} strokeWidth={1.8} />
                              )}
                              {l}
                            </button>
                          )
                        )}
                      </div>

                      <div className="h-4 w-px bg-[#e2ded9]" />

                      <div className="inline-flex items-center rounded-lg border border-[#e2ded9] bg-white p-0.5 text-[11px]">
                        {(["light", "dark"] as WallTheme[]).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() =>
                              handleQuickAppearance(selected.wall.id, {
                                theme: t,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 capitalize transition-colors cursor-pointer ${
                              selected.wall.theme === t
                                ? "bg-[#2d2c2b] font-medium text-white"
                                : "text-[#63605d] hover:text-[#2d2c2b]"
                            }`}
                          >
                            {t === "light" ? (
                              <Sun size={11.5} strokeWidth={1.8} />
                            ) : (
                              <Moon size={11.5} strokeWidth={1.8} />
                            )}
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <VideoWall
                    heading={selected.wall.heading}
                    subheading={selected.wall.subheading}
                    layout={selected.wall.layout}
                    theme={selected.wall.theme}
                    videos={visibleVideos}
                    compact
                  />
                </div>
              )}

              {activeTab === "curate" && (
                <div className="overflow-hidden rounded-xl border border-black/[0.07]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#e2ded9] bg-[#f9f4f2] text-neutral-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Video</th>
                        <th className="px-4 py-3 font-medium">Platform</th>
                        <th className="px-4 py-3 font-medium">Engagement</th>
                        <th className="px-4 py-3 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA]">
                      {selected.videos.map((v) => (
                        <tr
                          key={v.id}
                          className={v.hidden ? "bg-neutral-50/70 opacity-60" : ""}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {v.thumbnailUrl ? (
                                <img
                                  src={v.thumbnailUrl}
                                  alt={v.profileHandle}
                                  referrerPolicy="no-referrer"
                                  className="h-12 w-9 shrink-0 rounded-md object-cover bg-neutral-200"
                                />
                              ) : (
                                <div className="h-12 w-9 shrink-0 rounded-md bg-neutral-200" />
                              )}
                              <div className="min-w-0 max-w-md">
                                <p className="font-medium text-[#2d2c2b]">
                                  @{v.profileHandle}
                                </p>
                                <p className="mt-0.5 line-clamp-2 text-neutral-500">
                                  {v.title || v.caption || "No caption"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-neutral-700">
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.07] bg-[#f9f4f2] px-2 py-0.5 text-[11px] font-medium">
                              <PlatformIcon platform={v.platform} className="h-3 w-3" />
                              {platformLabel(v.platform)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-neutral-600">
                            <div>{formatCompactNumber(v.viewsCount)} views</div>
                            <div className="text-[11px] text-neutral-400">
                              {formatCompactNumber(v.likesCount)} likes
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleVideo(selected.wall.id, v.id, {
                                    pinned: !v.pinned,
                                  })
                                }
                                title={v.pinned ? "Unpin" : "Pin to top"}
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] cursor-pointer ${
                                  v.pinned
                                    ? "border-[#0061ef] bg-[#0061ef] text-white"
                                    : "border-[#e2ded9] text-neutral-600 hover:bg-[#f9f4f2]"
                                }`}
                              >
                                <Pin size={12} strokeWidth={1.8} />
                                {v.pinned ? "Pinned" : "Pin"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleVideo(selected.wall.id, v.id, {
                                    hidden: !v.hidden,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-black/[0.09] px-2 py-1 text-[11px] text-neutral-600 transition-colors hover:bg-[#f9f4f2] cursor-pointer"
                              >
                                {v.hidden ? (
                                  <>
                                    <Eye size={12} strokeWidth={1.8} /> Show
                                  </>
                                ) : (
                                  <>
                                    <EyeOff size={12} strokeWidth={1.8} /> Hide
                                  </>
                                )}
                              </button>
                              <a
                                href={v.watchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-black/[0.09] text-neutral-500 transition-colors hover:text-[#2d2c2b]"
                              >
                                <ExternalLink size={12} strokeWidth={1.8} />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "coupons" && (
                <div className="space-y-6">
                  <div>
                    <p className="mb-3 text-xs text-neutral-500">
                      Live preview of the embeddable collapsible Creator Coupons
                      component. Visitors click to expand and copy any creator
                      code.
                    </p>
                    <div className="max-w-xl">
                      <CouponDropdown
                        coupons={visibleCoupons}
                        productName={selected.wall.productName}
                        theme={selected.wall.theme}
                        defaultOpen
                      />
                    </div>
                  </div>

                  {/* Manual Add Coupon Form */}
                  <form
                    onSubmit={handleAddCoupon}
                    className="rounded-xl border border-black/[0.07] bg-[#f9f4f2]/70 p-4"
                  >
                    <p className="text-xs font-semibold text-[#2d2c2b]">
                      Add a Creator Coupon Code
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      Oriane automatically discovers codes when syncing, or you
                      can add partner codes manually here.
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                      <input
                        type="text"
                        required
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Code (e.g. TRMNL10)"
                        className="rounded-lg border border-black/[0.1] bg-white px-3 py-2 font-mono text-xs uppercase outline-none focus:border-[#0061ef]"
                      />
                      <input
                        type="text"
                        value={couponDiscount}
                        onChange={(e) => setCouponDiscount(e.target.value)}
                        placeholder="Offer (e.g. 10% off)"
                        className="rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-xs outline-none focus:border-[#0061ef]"
                      />
                      <input
                        type="text"
                        value={couponHandle}
                        onChange={(e) => setCouponHandle(e.target.value)}
                        placeholder="@creatorhandle"
                        className="rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-xs outline-none focus:border-[#0061ef]"
                      />
                      <select
                        value={couponPlatform}
                        onChange={(e) =>
                          setCouponPlatform(e.target.value as Platform)
                        }
                        className="rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-xs outline-none focus:border-[#0061ef]"
                      >
                        <option value="tiktok">TikTok</option>
                        <option value="instagram">Instagram</option>
                        <option value="youtube">YouTube</option>
                      </select>
                      <button
                        type="submit"
                        disabled={addingCoupon}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0061ef] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0052cc] disabled:opacity-50 cursor-pointer"
                      >
                        <Plus size={13} strokeWidth={2} />
                        {addingCoupon ? "Adding..." : "Add Code"}
                      </button>
                    </div>
                  </form>

                  {/* Coupon Curation Table */}
                  <div className="overflow-hidden rounded-xl border border-black/[0.07]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-black/[0.06] bg-[#f9f4f2] text-neutral-500">
                        <tr>
                          <th className="px-4 py-3 font-medium">Code</th>
                          <th className="px-4 py-3 font-medium">Creator</th>
                          <th className="px-4 py-3 font-medium">Platform</th>
                          <th className="px-4 py-3 font-medium">Source</th>
                          <th className="px-4 py-3 font-medium text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.06]">
                        {selected.coupons.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-8 text-center text-xs text-neutral-400"
                            >
                              No coupon codes cached for this wall yet. Click
                              &ldquo;Refresh from Oriane&rdquo; to scan creator
                              captions or add one above.
                            </td>
                          </tr>
                        ) : (
                          selected.coupons.map((c) => (
                            <tr
                              key={c.id}
                              className={c.hidden ? "bg-neutral-50/70 opacity-60" : ""}
                            >
                              <td className="px-4 py-3">
                                <span className="rounded-md border border-black/[0.08] bg-[#f9f4f2] px-2 py-0.5 font-mono text-xs font-semibold text-[#2d2c2b]">
                                  {c.code}
                                </span>
                                {c.discountText && (
                                  <span className="ml-2 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                    {c.discountText}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 font-medium text-[#2d2c2b]">
                                @{c.profileHandle}
                              </td>
                              <td className="px-4 py-3 text-neutral-700">
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.07] bg-[#f9f4f2] px-2 py-0.5 text-[11px] font-medium">
                                  <PlatformIcon
                                    platform={c.platform}
                                    className="h-3 w-3"
                                  />
                                  {platformLabel(c.platform)}
                                </span>
                              </td>
                              <td className="px-4 py-3 capitalize text-neutral-500">
                                {c.source}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleCoupon(
                                        selected.wall.id,
                                        c.id,
                                        !c.hidden
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-black/[0.09] px-2 py-1 text-[11px] text-neutral-600 transition-colors hover:bg-[#f9f4f2] cursor-pointer"
                                  >
                                    {c.hidden ? (
                                      <>
                                        <Eye size={12} strokeWidth={1.8} /> Show
                                      </>
                                    ) : (
                                      <>
                                        <EyeOff size={12} strokeWidth={1.8} /> Hide
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteCoupon(selected.wall.id, c.id)
                                    }
                                    aria-label="Delete coupon"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-black/[0.09] text-neutral-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash size={12} strokeWidth={1.8} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "embed" && (
                <div className="space-y-5">
                  <SnippetCard
                    title="Video Wall — HTML / Shopify / Webflow (Recommended)"
                    description="Drop these two lines into your product page. Renders inside an isolated Shadow DOM and loads from cache."
                    code={scriptSnippet}
                    copied={copiedKey === "script"}
                    onCopy={() => copySnippet("script", scriptSnippet)}
                  />
                  <SnippetCard
                    title="Creator Coupons Dropdown — Collapsible Component"
                    description="Embed a collapsible dropdown of creator coupon codes near your Add to Cart or checkout section. Uses the same embed.js script and database cache."
                    code={couponSnippet}
                    copied={copiedKey === "coupons"}
                    onCopy={() => copySnippet("coupons", couponSnippet)}
                  />
                  <SnippetCard
                    title="React / Next.js Component"
                    description="Use directly inside any React product page."
                    code={reactSnippet}
                    copied={copiedKey === "react"}
                    onCopy={() => copySnippet("react", reactSnippet)}
                  />
                  <SnippetCard
                    title="Iframe Embed"
                    description="Zero-JS fallback for strict CSP environments."
                    code={iframeSnippet}
                    copied={copiedKey === "iframe"}
                    onCopy={() => copySnippet("iframe", iframeSnippet)}
                  />
                  <div className="rounded-xl border border-[#e2ded9] bg-[#f9f4f2] p-4 text-xs text-neutral-600">
                    Public cached JSON endpoint:{" "}
                    <a
                      href={`/api/public/walls/${selected.wall.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[#2d2c2b] underline"
                    >
                      {origin}/api/public/walls/{selected.wall.slug}
                    </a>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="max-w-2xl space-y-5 rounded-xl border border-black/[0.07] p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700">
                        Wall Heading
                      </label>
                      <input
                        type="text"
                        value={editHeading}
                        onChange={(e) => setEditHeading(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700">
                        Subheading
                      </label>
                      <input
                        type="text"
                        value={editSubheading}
                        onChange={(e) => setEditSubheading(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700">
                      Oriane Search Query
                    </label>
                    <input
                      type="text"
                      value={editQuery}
                      onChange={(e) => setEditQuery(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700">
                      Context Keywords
                    </label>
                    <input
                      type="text"
                      value={editContext}
                      onChange={(e) => setEditContext(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#2d2c2b] outline-none transition-all placeholder:text-neutral-400 focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700">
                        Platforms
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ALL_PLATFORMS.map((p) => {
                          const active = editPlatforms.includes(p);
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() =>
                                setEditPlatforms((prev) =>
                                  togglePlatformIn(prev, p)
                                )
                              }
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? "border-[#0061ef] bg-[#0061ef] text-white"
                                  : "border-black/[0.09] bg-white text-neutral-600 hover:bg-[#f9f4f2]"
                              }`}
                            >
                              <PlatformIcon platform={p} className="h-3 w-3" />
                              {platformLabel(p)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700">
                        Max Cached Videos
                      </label>
                      <select
                        value={editMaxVideos}
                        onChange={(e) => setEditMaxVideos(Number(e.target.value))}
                        className="mt-1.5 w-full rounded-lg border border-[#e2ded9] bg-white px-3 py-2 text-sm outline-none focus:border-[#0061ef]"
                      >
                        {[6, 12, 18, 24].map((n) => (
                          <option key={n} value={n}>
                            Up to {n} videos
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editPositiveOnly}
                      onChange={(e) => setEditPositiveOnly(e.target.checked)}
                      className="h-4 w-4 rounded border-neutral-300 accent-[#111111]"
                    />
                    Prefer positive sentiment reviews
                  </label>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => handleSaveSettings(false)}
                      className="rounded-lg border border-black/[0.1] bg-white px-4 py-2 text-xs font-medium text-[#2d2c2b] transition-colors hover:bg-[#f9f4f2] cursor-pointer"
                    >
                      Save settings
                    </button>
                    <button
                      type="button"
                      disabled={savingSettings || refreshing}
                      onClick={() => handleSaveSettings(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0061ef] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#0052cc] cursor-pointer"
                    >
                      {(savingSettings || refreshing) && (
                        <Loader size={13} strokeWidth={2} className="animate-spin" />
                      )}
                      Save &amp; Refresh from Oriane
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Status Toast (replaces full-width layout-shifting banner) */}
      {(notice || error) && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-[0_10px_30px_rgba(45,44,43,0.14)] ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#2d2c2b] bg-[#2d2c2b] text-white"
          }`}
        >
          {!error && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ffce00] text-[#2d2c2b]">
              <Check size={10} strokeWidth={2.6} />
            </span>
          )}
          <span>{error || notice}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setNotice(null);
            }}
            aria-label="Dismiss"
            className="ml-1 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X size={12} strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}

function SnippetCard({
  title,
  description,
  code,
  copied,
  onCopy,
}: {
  title: string;
  description: string;
  code: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-[#2d2c2b]">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.09] bg-white px-3 py-1.5 text-xs font-medium text-[#2d2c2b] transition-colors hover:bg-[#f9f4f2] cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13} strokeWidth={2} className="text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy size={13} strokeWidth={1.8} />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#111113] p-4 font-mono text-xs leading-relaxed text-neutral-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
