import fs from "node:fs";
import path from "node:path";
import { createClient, type Client as LibsqlClient } from "@libsql/client";
import { neon } from "@neondatabase/serverless";
import type {
  Platform,
  User,
  Wall,
  WallCoupon,
  WallLayout,
  WallTheme,
  WallVideo,
} from "./types";

type Row = Record<string, unknown>;

interface SqlAdapter {
  kind: "postgres" | "sqlite";
  query(sql: string, params?: unknown[]): Promise<Row[]>;
  execute(sql: string, params?: unknown[]): Promise<void>;
}

let adapterPromise: Promise<SqlAdapter> | null = null;

function convertPlaceholdersToPg(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

async function createAdapter(): Promise<SqlAdapter> {
  const pgUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (pgUrl && (pgUrl.startsWith("postgres://") || pgUrl.startsWith("postgresql://"))) {
    const sqlFn = neon(pgUrl);
    const adapter: SqlAdapter = {
      kind: "postgres",
      async query(sql, params = []) {
        const rows = await sqlFn.query(convertPlaceholdersToPg(sql), params);
        return rows as Row[];
      },
      async execute(sql, params = []) {
        await sqlFn.query(convertPlaceholdersToPg(sql), params);
      },
    };
    await initSchema(adapter);
    return adapter;
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "as-seen-online.db");
  const client: LibsqlClient = createClient({ url: `file:${dbPath}` });

  const adapter: SqlAdapter = {
    kind: "sqlite",
    async query(sql, params = []) {
      const res = await client.execute({
        sql,
        args: params as Array<string | number | null | Uint8Array>,
      });
      return res.rows.map((r) => ({ ...r })) as Row[];
    },
    async execute(sql, params = []) {
      await client.execute({
        sql,
        args: params as Array<string | number | null | Uint8Array>,
      });
    },
  };
  await initSchema(adapter);
  return adapter;
}

async function initSchema(adapter: SqlAdapter): Promise<void> {
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS walls (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      query TEXT NOT NULL,
      context_terms TEXT NOT NULL DEFAULT '',
      platforms TEXT NOT NULL,
      positive_only INTEGER NOT NULL DEFAULT 1,
      max_videos INTEGER NOT NULL DEFAULT 12,
      layout TEXT NOT NULL DEFAULT 'masonry',
      theme TEXT NOT NULL DEFAULT 'light',
      heading TEXT NOT NULL DEFAULT 'As Seen Online',
      subheading TEXT NOT NULL DEFAULT 'Real people sharing their experience',
      cached_at TEXT,
      cache_ttl_minutes INTEGER NOT NULL DEFAULT 1440,
      oriane_request_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS wall_videos (
      id TEXT PRIMARY KEY,
      wall_id TEXT NOT NULL,
      oriane_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      platform_id TEXT NOT NULL,
      platform_type TEXT,
      profile_handle TEXT NOT NULL,
      profile_display_name TEXT,
      profile_picture_url TEXT,
      profile_followers_count INTEGER NOT NULL DEFAULT 0,
      title TEXT,
      caption TEXT,
      thumbnail_url TEXT,
      watch_url TEXT NOT NULL,
      embed_url TEXT NOT NULL,
      duration REAL,
      views_count INTEGER NOT NULL DEFAULT 0,
      likes_count INTEGER NOT NULL DEFAULT 0,
      comments_count INTEGER NOT NULL DEFAULT 0,
      shares_count INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      hashtags TEXT NOT NULL DEFAULT '[]',
      hidden INTEGER NOT NULL DEFAULT 0,
      pinned INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0
    )
  `);

  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS wall_coupons (
      id TEXT PRIMARY KEY,
      wall_id TEXT NOT NULL,
      code TEXT NOT NULL,
      discount_text TEXT,
      profile_handle TEXT NOT NULL,
      profile_display_name TEXT,
      profile_picture_url TEXT,
      platform TEXT NOT NULL,
      watch_url TEXT,
      source_snippet TEXT,
      source TEXT NOT NULL DEFAULT 'oriane',
      hidden INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);

  await adapter.execute(
    `CREATE INDEX IF NOT EXISTS idx_walls_user_id ON walls(user_id)`
  );
  await adapter.execute(
    `CREATE INDEX IF NOT EXISTS idx_wall_videos_wall_id ON wall_videos(wall_id)`
  );
}

export function getDb(): Promise<SqlAdapter> {
  if (!adapterPromise) {
    adapterPromise = createAdapter();
  }
  return adapterPromise;
}

function parseWall(row: Row): Wall {
  let platforms: Platform[] = ["tiktok", "instagram", "youtube"];
  try {
    const parsed = JSON.parse(String(row.platforms));
    if (Array.isArray(parsed)) platforms = parsed;
  } catch {
    // keep default
  }
  return {
    id: String(row.id),
    userId: String(row.user_id),
    slug: String(row.slug),
    name: String(row.name),
    productName: String(row.product_name),
    query: String(row.query),
    contextTerms: String(row.context_terms ?? ""),
    platforms,
    positiveOnly: Boolean(Number(row.positive_only)),
    maxVideos: Number(row.max_videos ?? 12),
    layout: (row.layout as WallLayout) || "masonry",
    theme: (row.theme as WallTheme) || "light",
    heading: String(row.heading ?? "As Seen Online"),
    subheading: String(row.subheading ?? ""),
    cachedAt: row.cached_at ? String(row.cached_at) : null,
    cacheTtlMinutes: Number(row.cache_ttl_minutes ?? 1440),
    orianeRequestCount: Number(row.oriane_request_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function parseVideo(row: Row): WallVideo {
  let hashtags: string[] = [];
  try {
    const parsed = JSON.parse(String(row.hashtags ?? "[]"));
    if (Array.isArray(parsed)) hashtags = parsed;
  } catch {
    // keep empty
  }
  return {
    id: String(row.id),
    wallId: String(row.wall_id),
    orianeId: String(row.oriane_id),
    platform: row.platform as Platform,
    platformId: String(row.platform_id),
    platformType: row.platform_type ? String(row.platform_type) : null,
    profileHandle: String(row.profile_handle),
    profileDisplayName: row.profile_display_name ? String(row.profile_display_name) : null,
    profilePictureUrl: row.profile_picture_url ? String(row.profile_picture_url) : null,
    profileFollowersCount: Number(row.profile_followers_count ?? 0),
    title: row.title ? String(row.title) : null,
    caption: row.caption ? String(row.caption) : null,
    thumbnailUrl: row.thumbnail_url ? String(row.thumbnail_url) : null,
    watchUrl: String(row.watch_url),
    embedUrl: String(row.embed_url),
    duration: row.duration != null ? Number(row.duration) : null,
    viewsCount: Number(row.views_count ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    commentsCount: Number(row.comments_count ?? 0),
    sharesCount: Number(row.shares_count ?? 0),
    publishedAt: row.published_at ? String(row.published_at) : null,
    hashtags,
    hidden: Boolean(Number(row.hidden)),
    pinned: Boolean(Number(row.pinned)),
    position: Number(row.position ?? 0),
  };
}

export async function createUser(input: {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}): Promise<User> {
  const db = await getDb();
  const createdAt = new Date().toISOString();
  await db.execute(
    `INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)`,
    [input.id, input.email.toLowerCase(), input.name, input.passwordHash, createdAt]
  );
  return {
    id: input.id,
    email: input.email.toLowerCase(),
    name: input.name,
    createdAt,
  };
}

export async function getUserRowByEmail(
  email: string
): Promise<(User & { passwordHash: string }) | null> {
  const db = await getDb();
  const rows = await db.query(
    `SELECT id, email, name, password_hash, created_at FROM users WHERE email = ? LIMIT 1`,
    [email.toLowerCase()]
  );
  if (!rows[0]) return null;
  return {
    id: String(rows[0].id),
    email: String(rows[0].email),
    name: String(rows[0].name),
    passwordHash: String(rows[0].password_hash),
    createdAt: String(rows[0].created_at),
  };
}

export async function createSession(input: {
  token: string;
  userId: string;
  expiresAt: string;
}): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`,
    [input.token, input.userId, input.expiresAt, new Date().toISOString()]
  );
}

export async function getUserBySessionToken(token: string): Promise<User | null> {
  const db = await getDb();
  const rows = await db.query(
    `SELECT u.id, u.email, u.name, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ? LIMIT 1`,
    [token]
  );
  if (!rows[0]) return null;
  if (new Date(String(rows[0].expires_at)).getTime() < Date.now()) {
    await deleteSession(token);
    return null;
  }
  return {
    id: String(rows[0].id),
    email: String(rows[0].email),
    name: String(rows[0].name),
    createdAt: String(rows[0].created_at),
  };
}

export async function deleteSession(token: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM sessions WHERE token = ?`, [token]);
}

export async function listWallsByUser(userId: string): Promise<Wall[]> {
  const db = await getDb();
  const rows = await db.query(
    `SELECT * FROM walls WHERE user_id = ? ORDER BY updated_at DESC`,
    [userId]
  );
  return rows.map(parseWall);
}

export async function getWallById(id: string): Promise<Wall | null> {
  const db = await getDb();
  const rows = await db.query(`SELECT * FROM walls WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ? parseWall(rows[0]) : null;
}

export async function getWallBySlug(slug: string): Promise<Wall | null> {
  const db = await getDb();
  const rows = await db.query(`SELECT * FROM walls WHERE slug = ? LIMIT 1`, [slug]);
  return rows[0] ? parseWall(rows[0]) : null;
}

export async function createWall(input: {
  id: string;
  userId: string;
  slug: string;
  name: string;
  productName: string;
  query: string;
  contextTerms?: string;
  platforms: Platform[];
  positiveOnly: boolean;
  maxVideos: number;
  layout: WallLayout;
  theme: WallTheme;
  heading: string;
  subheading: string;
}): Promise<Wall> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO walls (
      id, user_id, slug, name, product_name, query, context_terms, platforms,
      positive_only, max_videos, layout, theme, heading, subheading,
      cached_at, cache_ttl_minutes, oriane_request_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.id,
      input.userId,
      input.slug,
      input.name,
      input.productName,
      input.query,
      input.contextTerms ?? "",
      JSON.stringify(input.platforms),
      input.positiveOnly ? 1 : 0,
      input.maxVideos,
      input.layout,
      input.theme,
      input.heading,
      input.subheading,
      null,
      1440,
      0,
      now,
      now,
    ]
  );
  const created = await getWallById(input.id);
  if (!created) throw new Error("Failed to create wall");
  return created;
}

export async function updateWall(
  id: string,
  patch: Partial<{
    name: string;
    productName: string;
    query: string;
    contextTerms: string;
    platforms: Platform[];
    positiveOnly: boolean;
    maxVideos: number;
    layout: WallLayout;
    theme: WallTheme;
    heading: string;
    subheading: string;
    cachedAt: string | null;
    incrementOrianeCount: boolean;
  }>
): Promise<Wall | null> {
  const existing = await getWallById(id);
  if (!existing) return null;
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE walls SET
      name = ?,
      product_name = ?,
      query = ?,
      context_terms = ?,
      platforms = ?,
      positive_only = ?,
      max_videos = ?,
      layout = ?,
      theme = ?,
      heading = ?,
      subheading = ?,
      cached_at = ?,
      oriane_request_count = ?,
      updated_at = ?
    WHERE id = ?`,
    [
      patch.name ?? existing.name,
      patch.productName ?? existing.productName,
      patch.query ?? existing.query,
      patch.contextTerms ?? existing.contextTerms,
      JSON.stringify(patch.platforms ?? existing.platforms),
      (patch.positiveOnly ?? existing.positiveOnly) ? 1 : 0,
      patch.maxVideos ?? existing.maxVideos,
      patch.layout ?? existing.layout,
      patch.theme ?? existing.theme,
      patch.heading ?? existing.heading,
      patch.subheading ?? existing.subheading,
      patch.cachedAt !== undefined ? patch.cachedAt : existing.cachedAt,
      existing.orianeRequestCount + (patch.incrementOrianeCount ? 1 : 0),
      now,
      id,
    ]
  );
  return getWallById(id);
}

export async function deleteWall(id: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM wall_videos WHERE wall_id = ?`, [id]);
  await db.execute(`DELETE FROM walls WHERE id = ?`, [id]);
}

export async function getWallVideos(
  wallId: string,
  includeHidden = true
): Promise<WallVideo[]> {
  const db = await getDb();
  const rows = await db.query(
    includeHidden
      ? `SELECT * FROM wall_videos WHERE wall_id = ? ORDER BY pinned DESC, position ASC`
      : `SELECT * FROM wall_videos WHERE wall_id = ? AND hidden = 0 ORDER BY pinned DESC, position ASC`,
    [wallId]
  );
  return rows.map(parseVideo);
}

export async function getSamplePublicVideos(limit = 9): Promise<WallVideo[]> {
  try {
    const db = await getDb();
    const rows = await db.query(
      `SELECT * FROM wall_videos WHERE hidden = 0 AND thumbnail_url IS NOT NULL AND thumbnail_url != '' ORDER BY views_count DESC LIMIT ?`,
      [limit]
    );
    return rows.map(parseVideo);
  } catch {
    return [];
  }
}

export async function replaceWallVideos(
  wallId: string,
  videos: Omit<WallVideo, "hidden" | "pinned">[]
): Promise<WallVideo[]> {
  const db = await getDb();
  const existing = await getWallVideos(wallId, true);
  const existingByOrianeId = new Map(existing.map((v) => [v.orianeId, v]));

  await db.execute(`DELETE FROM wall_videos WHERE wall_id = ?`, [wallId]);

  for (const video of videos) {
    const prev = existingByOrianeId.get(video.orianeId);
    await db.execute(
      `INSERT INTO wall_videos (
        id, wall_id, oriane_id, platform, platform_id, platform_type,
        profile_handle, profile_display_name, profile_picture_url, profile_followers_count,
        title, caption, thumbnail_url, watch_url, embed_url, duration,
        views_count, likes_count, comments_count, shares_count, published_at,
        hashtags, hidden, pinned, position
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        video.id,
        wallId,
        video.orianeId,
        video.platform,
        video.platformId,
        video.platformType,
        video.profileHandle,
        video.profileDisplayName,
        video.profilePictureUrl,
        video.profileFollowersCount,
        video.title,
        video.caption,
        video.thumbnailUrl,
        video.watchUrl,
        video.embedUrl,
        video.duration,
        video.viewsCount,
        video.likesCount,
        video.commentsCount,
        video.sharesCount,
        video.publishedAt,
        JSON.stringify(video.hashtags),
        prev?.hidden ? 1 : 0,
        prev?.pinned ? 1 : 0,
        video.position,
      ]
    );
  }

  await updateWall(wallId, {
    cachedAt: new Date().toISOString(),
    incrementOrianeCount: true,
  });

  return getWallVideos(wallId, true);
}

export async function updateWallVideoFlags(
  wallId: string,
  videoId: string,
  patch: { hidden?: boolean; pinned?: boolean }
): Promise<void> {
  const db = await getDb();
  if (patch.hidden !== undefined) {
    await db.execute(
      `UPDATE wall_videos SET hidden = ? WHERE id = ? AND wall_id = ?`,
      [patch.hidden ? 1 : 0, videoId, wallId]
    );
  }
  if (patch.pinned !== undefined) {
    await db.execute(
      `UPDATE wall_videos SET pinned = ? WHERE id = ? AND wall_id = ?`,
      [patch.pinned ? 1 : 0, videoId, wallId]
    );
  }
}

function rowToCoupon(row: Row): WallCoupon {
  return {
    id: String(row.id),
    wallId: String(row.wall_id),
    code: String(row.code),
    discountText: row.discount_text ? String(row.discount_text) : null,
    profileHandle: String(row.profile_handle),
    profileDisplayName: row.profile_display_name
      ? String(row.profile_display_name)
      : null,
    profilePictureUrl: row.profile_picture_url
      ? String(row.profile_picture_url)
      : null,
    platform: String(row.platform) as Platform,
    watchUrl: row.watch_url ? String(row.watch_url) : null,
    sourceSnippet: row.source_snippet ? String(row.source_snippet) : null,
    source: row.source === "manual" ? "manual" : "oriane",
    hidden: Boolean(Number(row.hidden)),
    createdAt: String(row.created_at),
  };
}

export async function getWallCoupons(
  wallId: string,
  includeHidden = false
): Promise<WallCoupon[]> {
  const db = await getDb();
  const rows = await db.query(
    includeHidden
      ? `SELECT * FROM wall_coupons WHERE wall_id = ? ORDER BY source DESC, created_at DESC`
      : `SELECT * FROM wall_coupons WHERE wall_id = ? AND hidden = 0 ORDER BY source DESC, created_at DESC`,
    [wallId]
  );
  return rows.map(rowToCoupon);
}

export async function replaceOrianeWallCoupons(
  wallId: string,
  coupons: Omit<WallCoupon, "hidden">[]
): Promise<WallCoupon[]> {
  const db = await getDb();
  const existing = await getWallCoupons(wallId, true);
  const existingHiddenByCode = new Map(
    existing
      .filter((c) => c.source === "oriane")
      .map((c) => [c.code.toUpperCase(), c.hidden])
  );
  const manualCodes = new Set(
    existing.filter((c) => c.source === "manual").map((c) => c.code.toUpperCase())
  );

  await db.execute(
    `DELETE FROM wall_coupons WHERE wall_id = ? AND source = 'oriane'`,
    [wallId]
  );

  for (const coupon of coupons) {
    const upper = coupon.code.toUpperCase();
    if (manualCodes.has(upper)) continue;
    await db.execute(
      `INSERT INTO wall_coupons (
        id, wall_id, code, discount_text, profile_handle, profile_display_name,
        profile_picture_url, platform, watch_url, source_snippet, source, hidden, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'oriane', ?, ?)`,
      [
        coupon.id,
        wallId,
        upper,
        coupon.discountText,
        coupon.profileHandle,
        coupon.profileDisplayName,
        coupon.profilePictureUrl,
        coupon.platform,
        coupon.watchUrl,
        coupon.sourceSnippet,
        existingHiddenByCode.get(upper) ? 1 : 0,
        coupon.createdAt,
      ]
    );
  }

  return getWallCoupons(wallId, true);
}

export async function addManualWallCoupon(input: {
  id: string;
  wallId: string;
  code: string;
  discountText?: string | null;
  profileHandle: string;
  platform: Platform;
  watchUrl?: string | null;
}): Promise<WallCoupon> {
  const db = await getDb();
  const now = new Date().toISOString();
  const upperCode = input.code.trim().toUpperCase();
  const cleanHandle = input.profileHandle.trim().replace(/^@+/, "") || "creator";
  await db.execute(
    `INSERT INTO wall_coupons (
      id, wall_id, code, discount_text, profile_handle, profile_display_name,
      profile_picture_url, platform, watch_url, source_snippet, source, hidden, created_at
    ) VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, ?, NULL, 'manual', 0, ?)`,
    [
      input.id,
      input.wallId,
      upperCode,
      input.discountText?.trim() || null,
      cleanHandle,
      input.platform,
      input.watchUrl?.trim() || null,
      now,
    ]
  );
  return {
    id: input.id,
    wallId: input.wallId,
    code: upperCode,
    discountText: input.discountText?.trim() || null,
    profileHandle: cleanHandle,
    profileDisplayName: null,
    profilePictureUrl: null,
    platform: input.platform,
    watchUrl: input.watchUrl?.trim() || null,
    sourceSnippet: null,
    source: "manual",
    hidden: false,
    createdAt: now,
  };
}

export async function updateWallCouponFlags(
  wallId: string,
  couponId: string,
  patch: { hidden?: boolean }
): Promise<void> {
  const db = await getDb();
  if (patch.hidden !== undefined) {
    await db.execute(
      `UPDATE wall_coupons SET hidden = ? WHERE id = ? AND wall_id = ?`,
      [patch.hidden ? 1 : 0, couponId, wallId]
    );
  }
}

export async function deleteWallCoupon(
  wallId: string,
  couponId: string
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `DELETE FROM wall_coupons WHERE id = ? AND wall_id = ?`,
    [couponId, wallId]
  );
}
