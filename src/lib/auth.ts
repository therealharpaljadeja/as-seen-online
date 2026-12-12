import crypto from "node:crypto";
import { cookies } from "next/headers";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createSession, deleteSession, getUserBySessionToken } from "./db";
import type { User } from "./types";

const SESSION_COOKIE = "as_seen_session";
const SESSION_TTL_DAYS = 30;

export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(10).toString("hex")}`;
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `wall-${crypto.randomBytes(3).toString("hex")}`;
}

export async function createSessionForUser(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await createSession({ token, userId, expiresAt });

  const isProd = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    partitioned: isProd,
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });

  return token;
}

export async function clearCurrentSession(): Promise<void> {
  const isProd = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await deleteSession(token);
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    partitioned: isProd,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<User | null> {
  if (isClerkConfigured()) {
    const { userId } = await auth();
    if (!userId) return null;
    const cu = await currentUser();
    const email =
      cu?.primaryEmailAddress?.emailAddress ||
      cu?.emailAddresses?.[0]?.emailAddress ||
      `${userId}@clerk.user`;
    const name =
      [cu?.firstName, cu?.lastName].filter(Boolean).join(" ") ||
      cu?.username ||
      email.split("@")[0];
    return {
      id: userId,
      email,
      name,
      createdAt: cu?.createdAt
        ? new Date(cu.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getUserBySessionToken(token);
}
