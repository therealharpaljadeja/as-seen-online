import { generateId } from "./auth";
import type { Platform, WallCoupon, WallVideo } from "./types";

const ORIANE_BASE_URL = "https://connect.oriane.xyz";

interface OrianeMedia {
  type: "image" | "video";
  duration: number | null;
  caption: string | null;
  transcript?: string | null;
  transcriptSentimentPolarity?: number | null;
}

interface OrianeContentResult {
  id: string;
  platform: Platform;
  platformId: string;
  platformType: string | null;
  profileHandle: string;
  profileDisplayName: string | null;
  profilePictureUrl: string | null;
  profileFollowersCount: number;
  title: string | null;
  caption: string | null;
  thumbnailMediaUrl: string | null;
  publishedAt: string | null;
  viewsCount: number | null;
  likesCount: number | null;
  sharesCount: number | null;
  commentsCount: number | null;
  hashtags?: string[];
  media?: OrianeMedia[];
  commentsGlobalSentimentPolarity?: number | null;
}

interface OrianeSearchResponse {
  data?: {
    results?: OrianeContentResult[];
  };
  error?: {
    message?: string;
    code?: string;
  };
}

export function buildPlatformUrls(
  platform: Platform,
  platformId: string,
  profileHandle: string
): { watchUrl: string; embedUrl: string } {
  if (platform === "youtube") {
    return {
      watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(platformId)}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(platformId)}?autoplay=1&rel=0`,
    };
  }
  if (platform === "tiktok") {
    return {
      watchUrl: `https://www.tiktok.com/@${encodeURIComponent(profileHandle)}/video/${encodeURIComponent(platformId)}`,
      embedUrl: `https://www.tiktok.com/player/v1/${encodeURIComponent(platformId)}?autoplay=1`,
    };
  }
  return {
    watchUrl: `https://www.instagram.com/reel/${encodeURIComponent(platformId)}/`,
    embedUrl: `https://www.instagram.com/reel/${encodeURIComponent(platformId)}/embed/`,
  };
}

function splitTerms(raw: string): string[] {
  return raw
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildSearchPayload(opts: {
  query: string;
  contextTerms?: string;
  platforms: Platform[];
  positiveOnly: boolean;
}) {
  const primaryTerms = splitTerms(opts.query);
  const hashtagTerms = primaryTerms
    .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter((t) => t.length >= 2);

  const queries: Array<Record<string, unknown>> = [
    {
      operator: "or",
      filters: {
        caption: { includesExactly: { values: primaryTerms, operator: "or" } },
        transcript: { includesExactly: { values: primaryTerms, operator: "or" } },
        ...(hashtagTerms.length > 0
          ? { hashtags: { includesExactly: { values: hashtagTerms, operator: "or" } } }
          : {}),
      },
    },
  ];

  const contextList = splitTerms(opts.contextTerms || "");
  if (contextList.length > 0) {
    const contextHashtags = contextList
      .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ""))
      .filter((t) => t.length >= 2);
    queries.push({
      operator: "or",
      filters: {
        caption: { includesExactly: { values: contextList, operator: "or" } },
        transcript: { includesExactly: { values: contextList, operator: "or" } },
        ...(contextHashtags.length > 0
          ? {
              hashtags: {
                includesExactly: { values: contextHashtags, operator: "or" },
              },
            }
          : {}),
      },
    });
  }

  const topFilters: Record<string, unknown> = {
    platform: { includes: opts.platforms },
    format: { includes: ["video"] },
  };

  if (opts.positiveOnly) {
    topFilters.transcriptSentimentPolarity = { min: 0.05, max: 1 };
  }

  return {
    operator: "and",
    filters: topFilters,
    queries,
  };
}

async function runOrianeQuery(
  apiKey: string,
  payload: Record<string, unknown>,
  limit: number,
  projection: "basic" | "default"
): Promise<OrianeContentResult[]> {
  const url = `${ORIANE_BASE_URL}/rest/contents/search?projection=${projection}&limit=${Math.min(
    Math.max(limit, 1),
    50
  )}&sort=viewsCount:desc`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const json = (await res.json()) as OrianeSearchResponse;
  if (!res.ok) {
    const message = json.error?.message || `Oriane API error (${res.status})`;
    throw new Error(message);
  }

  return json.data?.results ?? [];
}

function normalizeHandle(handle: string): string {
  return handle.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function tokenizeText(text: string): Set<string> {
  const cleaned = text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/#[a-z0-9_]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ");
  const words = cleaned.split(/\s+/).filter((w) => w.length >= 3);
  return new Set(words);
}

function textSimilarity(a: Set<string>, b: Set<string>): { jaccard: number; overlap: number } {
  if (a.size === 0 || b.size === 0) return { jaccard: 0, overlap: 0 };
  let overlap = 0;
  for (const w of a) {
    if (b.has(w)) overlap += 1;
  }
  const union = a.size + b.size - overlap;
  return { jaccard: union > 0 ? overlap / union : 0, overlap };
}

export interface DedupeCandidate {
  platform: Platform;
  platformId: string;
  profileHandle: string;
  title: string | null;
  caption: string | null;
  duration: number | null;
  viewsCount: number;
  likesCount: number;
  thumbnailUrl?: string | null;
}

function engagementScore(item: DedupeCandidate): number {
  const thumbBonus = item.thumbnailUrl ? 1000 : 0;
  return (item.viewsCount || 0) + (item.likesCount || 0) * 10 + thumbBonus;
}

/**
 * Removes exact and cross-platform duplicate posts (e.g. a creator uploading
 * the same clip to both TikTok and Instagram Reels), keeping the higher-engagement post.
 */
export function dedupeCrossPlatformVideos<T extends DedupeCandidate>(items: T[]): T[] {
  const kept: { item: T; handle: string; tokens: Set<string> }[] = [];

  for (const item of items) {
    const handle = normalizeHandle(item.profileHandle || "");
    const tokens = tokenizeText(`${item.title || ""} ${item.caption || ""}`);

    let duplicateIndex = -1;

    for (let i = 0; i < kept.length; i += 1) {
      const existing = kept[i];
      if (
        existing.item.platform === item.platform &&
        existing.item.platformId === item.platformId
      ) {
        duplicateIndex = i;
        break;
      }

      const sameCreator = Boolean(handle) && handle === existing.handle;
      const bothHaveDuration =
        typeof item.duration === "number" &&
        item.duration > 0 &&
        typeof existing.item.duration === "number" &&
        existing.item.duration > 0;
      const durationDiff = bothHaveDuration
        ? Math.abs((item.duration as number) - (existing.item.duration as number))
        : Number.POSITIVE_INFINITY;
      const { jaccard, overlap } = textSimilarity(tokens, existing.tokens);

      if (sameCreator) {
        const sameClipByDurationAndText =
          durationDiff <= 3 && (jaccard >= 0.2 || overlap >= 3);
        const sameClipByDurationOnly =
          durationDiff <= 1.5 && (tokens.size < 4 || existing.tokens.size < 4);
        const sameClipByTextOnly = jaccard >= 0.45 && overlap >= 3;

        if (sameClipByDurationAndText || sameClipByDurationOnly || sameClipByTextOnly) {
          duplicateIndex = i;
          break;
        }
      } else if (durationDiff <= 3 && jaccard >= 0.7 && overlap >= 5) {
        duplicateIndex = i;
        break;
      }
    }

    if (duplicateIndex === -1) {
      kept.push({ item, handle, tokens });
    } else if (engagementScore(item) > engagementScore(kept[duplicateIndex].item)) {
      kept[duplicateIndex] = { item, handle, tokens };
    }
  }

  return kept.map((entry) => entry.item);
}

export async function searchOrianeVideos(opts: {
  wallId: string;
  query: string;
  contextTerms?: string;
  platforms: Platform[];
  positiveOnly: boolean;
  limit: number;
}): Promise<{
  videos: Omit<WallVideo, "hidden" | "pinned">[];
  fallbackUsed: boolean;
}> {
  const apiKey = process.env.ORIANE_API_KEY;
  if (!apiKey) {
    throw new Error("ORIANE_API_KEY is not configured on the server.");
  }

  const platforms: Platform[] =
    opts.platforms.length > 0 ? opts.platforms : ["tiktok", "instagram", "youtube"];

  const perPlatformLimit = Math.min(Math.max(opts.limit, 15), 40);

  async function queryAcrossPlatforms(
    positiveOnly: boolean
  ): Promise<OrianeContentResult[]> {
    const batches = await Promise.all(
      platforms.map((platform) =>
        runOrianeQuery(
          apiKey!,
          buildSearchPayload({
            query: opts.query,
            contextTerms: opts.contextTerms,
            platforms: [platform],
            positiveOnly,
          }),
          perPlatformLimit,
          "basic"
        )
      )
    );
    const merged: OrianeContentResult[] = [];
    const seen = new Set<string>();
    for (const batch of batches) {
      for (const item of batch) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
    }
    merged.sort((a, b) => (b.viewsCount ?? 0) - (a.viewsCount ?? 0));
    return merged;
  }

  let fallbackUsed = false;
  const results = await queryAcrossPlatforms(opts.positiveOnly);

  // If positive sentiment filter is too restrictive (many TikTok/Reel clips use music
  // without spoken transcripts), supplement with non-sentiment-filtered matches.
  if (opts.positiveOnly && results.length < Math.min(opts.limit, 8)) {
    fallbackUsed = true;
    const broader = await queryAcrossPlatforms(false);
    const seen = new Set(results.map((r) => r.id));
    for (const item of broader) {
      if (!seen.has(item.id)) {
        results.push(item);
        seen.add(item.id);
      }
    }
  }

  const mapped: Omit<WallVideo, "hidden" | "pinned">[] = results.map((r, index) => {
    const { watchUrl, embedUrl } = buildPlatformUrls(
      r.platform,
      r.platformId,
      r.profileHandle
    );
    const firstVideo = r.media?.find((m) => m.type === "video") ?? r.media?.[0];
    return {
      id: generateId("vid"),
      wallId: opts.wallId,
      orianeId: r.id,
      platform: r.platform,
      platformId: r.platformId,
      platformType: r.platformType ?? null,
      profileHandle: r.profileHandle,
      profileDisplayName: r.profileDisplayName ?? null,
      profilePictureUrl: r.profilePictureUrl ?? null,
      profileFollowersCount: r.profileFollowersCount ?? 0,
      title: r.title ?? null,
      caption: r.caption ?? null,
      thumbnailUrl: r.thumbnailMediaUrl ?? null,
      watchUrl,
      embedUrl,
      duration: firstVideo?.duration ?? null,
      viewsCount: r.viewsCount ?? 0,
      likesCount: r.likesCount ?? 0,
      commentsCount: r.commentsCount ?? 0,
      sharesCount: r.sharesCount ?? 0,
      publishedAt: r.publishedAt ?? null,
      hashtags: r.hashtags ?? [],
      position: index,
    };
  });

  const videos = dedupeCrossPlatformVideos(mapped)
    .slice(0, opts.limit)
    .map((v, index) => ({ ...v, position: index }));

  return { videos, fallbackUsed };
}

const CODE_STOPWORDS = new Set([
  "FOR",
  "THE",
  "AND",
  "WITH",
  "LINK",
  "BELOW",
  "HERE",
  "THIS",
  "THAT",
  "FROM",
  "YOUR",
  "GET",
  "SAVE",
  "OFF",
  "FREE",
  "CLICK",
  "CHECK",
  "WATCH",
  "VIDEO",
  "DESCRIPTION",
  "BIO",
  "SHOP",
  "STORE",
  "SITE",
  "APP",
  "URL",
  "HTTP",
  "HTTPS",
  "WWW",
  "COM",
  "ALL",
  "NEW",
  "NOW",
  "TODAY",
  "ONLY",
  "MORE",
  "BEST",
  "YOU",
  "OUR",
  "USE",
  "CODE",
  "PROMO",
  "COUPON",
  "DISCOUNT",
  "DEAL",
  "DEALS",
  "SALE",
  "AT",
  "ON",
  "IN",
  "TO",
  "OF",
  "IS",
  "ARE",
  "WAS",
  "NOT",
  "OUT",
  "CAN",
  "WILL",
  "JUST",
  "ALSO",
  "EVEN",
  "INTO",
  "OVER",
  "WHEN",
  "WHAT",
  "HOW",
  "WHY",
  "WHO",
  "WHERE",
  "THERE",
  "THEIR",
  "ABOUT",
  "AFTER",
  "BEFORE",
  "CHECKOUT",
]);

function extractDiscountLabel(text: string): string | null {
  const m = text.match(
    /(?:up\s+to\s+)?(?:\$\d{1,4}\s*off|\d{1,2}%\s*off|free\s+(?:shipping|trial|gift|accessories|month))/i
  );
  if (!m) return null;
  return m[0].replace(/\s+/g, " ").trim();
}

function extractBrandScopedChunks(
  caption: string,
  title: string | null,
  brandTerms: string[]
): string[] {
  const normalizedTerms = brandTerms
    .map((t) => t.toLowerCase().trim())
    .filter((t) => t.length >= 2);

  // Short social captions (TikTok / Instagram) are single-product posts
  if (caption.length <= 420) {
    return [caption];
  }

  // Long YouTube descriptions frequently bundle multiple unrelated sponsors.
  // Restrict extraction to lines/adjacent lines that mention the brand.
  const lines = caption.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const matchingWindows: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const lower = lines[i].toLowerCase();
    const mentionsBrand = normalizedTerms.some((term) => lower.includes(term));
    if (mentionsBrand) {
      const windowText = [lines[i - 1], lines[i], lines[i + 1]]
        .filter(Boolean)
        .join(" ");
      matchingWindows.push(windowText);
    }
  }

  if (matchingWindows.length === 0 && title) {
    const lowerTitle = title.toLowerCase();
    if (normalizedTerms.some((term) => lowerTitle.includes(term))) {
      matchingWindows.push(caption.slice(0, 320));
    }
  }

  return matchingWindows;
}

export function extractCouponsFromText(
  text: string
): Array<{ code: string; discountText: string | null; snippet: string }> {
  const results: Array<{ code: string; discountText: string | null; snippet: string }> = [];
  const pattern =
    /(?:use\s+(?:my\s+)?(?:promo|discount|coupon|referral)?\s*code|(?:promo|discount|coupon|referral)\s+code|\bcode\s*[:#-])\s*["'`#]?([A-Za-z0-9][A-Za-z0-9_-]{2,19})["'`]?/gi;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const raw = match[1];
    const upper = raw.toUpperCase();
    if (CODE_STOPWORDS.has(upper)) continue;
    // Reject purely lowercase common English words unless they contain digits
    const isAllLower = raw === raw.toLowerCase();
    const hasDigit = /\d/.test(raw);
    if (isAllLower && !hasDigit && raw.length < 6) continue;
    if (/^\d{4}$/.test(raw) && Number(raw) >= 2020 && Number(raw) <= 2030) continue;

    const start = Math.max(0, match.index - 80);
    const end = Math.min(text.length, match.index + match[0].length + 100);
    const snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
    const discountText = extractDiscountLabel(snippet);

    results.push({ code: upper, discountText, snippet });
  }

  return results;
}

export async function searchOrianeCoupons(opts: {
  wallId: string;
  query: string;
  platforms: Platform[];
}): Promise<Omit<WallCoupon, "hidden">[]> {
  const apiKey = process.env.ORIANE_API_KEY;
  if (!apiKey) return [];

  const platforms: Platform[] =
    opts.platforms.length > 0 ? opts.platforms : ["tiktok", "instagram", "youtube"];
  const brandTerms = splitTerms(opts.query);
  if (brandTerms.length === 0) return [];

  const promoTerms = [
    "use code",
    "promo code",
    "discount code",
    "coupon code",
    "coupon",
    "code:",
    "% off",
    "off with code",
  ];

  let results: OrianeContentResult[] = [];
  try {
    results = await runOrianeQuery(
      apiKey,
      buildSearchPayload({
        query: opts.query,
        contextTerms: promoTerms.join(", "),
        platforms,
        positiveOnly: false,
      }),
      20,
      "default"
    );
  } catch {
    return [];
  }

  const now = new Date().toISOString();
  const byCode = new Map<string, { coupon: Omit<WallCoupon, "hidden">; views: number }>();

  for (const r of results) {
    const caption = r.caption || "";
    if (!caption) continue;

    const chunks = extractBrandScopedChunks(caption, r.title ?? null, brandTerms);
    const { watchUrl } = buildPlatformUrls(r.platform, r.platformId, r.profileHandle);

    for (const chunk of chunks) {
      const extracted = extractCouponsFromText(chunk);
      for (const hit of extracted) {
        const existing = byCode.get(hit.code);
        const views = r.viewsCount ?? 0;
        if (!existing || views > existing.views) {
          byCode.set(hit.code, {
            views,
            coupon: {
              id: generateId("cpn"),
              wallId: opts.wallId,
              code: hit.code,
              discountText: hit.discountText,
              profileHandle: r.profileHandle,
              profileDisplayName: r.profileDisplayName ?? null,
              profilePictureUrl: r.profilePictureUrl ?? null,
              platform: r.platform,
              watchUrl,
              sourceSnippet: hit.snippet,
              source: "oriane",
              createdAt: now,
            },
          });
        }
      }
    }
  }

  return Array.from(byCode.values())
    .sort((a, b) => b.views - a.views)
    .slice(0, 12)
    .map((entry) => entry.coupon);
}
