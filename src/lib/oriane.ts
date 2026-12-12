import { generateId } from "./auth";
import type { Platform, WallVideo } from "./types";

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
    queries.push({
      operator: "or",
      filters: {
        caption: { includesExactly: { values: contextList, operator: "or" } },
        transcript: { includesExactly: { values: contextList, operator: "or" } },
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

  let fallbackUsed = false;
  let results = await runOrianeQuery(
    apiKey,
    buildSearchPayload({
      query: opts.query,
      contextTerms: opts.contextTerms,
      platforms,
      positiveOnly: opts.positiveOnly,
    }),
    opts.limit,
    "basic"
  );

  // If positive sentiment filter is too restrictive (many videos lack processed sentiment),
  // fall back cleanly to the non-sentiment-filtered query so the wall is populated.
  if (opts.positiveOnly && results.length < 3) {
    fallbackUsed = true;
    const broader = await runOrianeQuery(
      apiKey,
      buildSearchPayload({
        query: opts.query,
        contextTerms: opts.contextTerms,
        platforms,
        positiveOnly: false,
      }),
      opts.limit,
      "basic"
    );
    const seen = new Set(results.map((r) => r.id));
    for (const item of broader) {
      if (!seen.has(item.id)) {
        results.push(item);
        seen.add(item.id);
      }
    }
    results = results.slice(0, opts.limit);
  }

  const videos: Omit<WallVideo, "hidden" | "pinned">[] = results.map((r, index) => {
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

  return { videos, fallbackUsed };
}
