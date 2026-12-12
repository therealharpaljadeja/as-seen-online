export type Platform = "tiktok" | "instagram" | "youtube";
export type WallLayout = "grid" | "carousel" | "masonry";
export type WallTheme = "light" | "dark";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Wall {
  id: string;
  userId: string;
  slug: string;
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
  cacheTtlMinutes: number;
  orianeRequestCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WallVideo {
  id: string;
  wallId: string;
  orianeId: string;
  platform: Platform;
  platformId: string;
  platformType: string | null;
  profileHandle: string;
  profileDisplayName: string | null;
  profilePictureUrl: string | null;
  profileFollowersCount: number;
  title: string | null;
  caption: string | null;
  thumbnailUrl: string | null;
  watchUrl: string;
  embedUrl: string;
  duration: number | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  publishedAt: string | null;
  hashtags: string[];
  hidden: boolean;
  pinned: boolean;
  position: number;
}

export interface WallCoupon {
  id: string;
  wallId: string;
  code: string;
  discountText: string | null;
  profileHandle: string;
  profileDisplayName: string | null;
  profilePictureUrl: string | null;
  platform: Platform;
  watchUrl: string | null;
  sourceSnippet: string | null;
  source: "oriane" | "manual";
  hidden: boolean;
  createdAt: string;
}

export interface PublicWallPayload {
  wall: {
    slug: string;
    name: string;
    productName: string;
    heading: string;
    subheading: string;
    layout: WallLayout;
    theme: WallTheme;
    platforms: Platform[];
    cachedAt: string | null;
  };
  videos: Array<{
    id: string;
    platform: Platform;
    platformId: string;
    platformType: string | null;
    profileHandle: string;
    profileDisplayName: string | null;
    profilePictureUrl: string | null;
    title: string | null;
    caption: string | null;
    thumbnailUrl: string | null;
    watchUrl: string;
    embedUrl: string;
    duration: number | null;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    publishedAt: string | null;
    pinned: boolean;
  }>;
  coupons: Array<{
    id: string;
    code: string;
    discountText: string | null;
    profileHandle: string;
    profileDisplayName: string | null;
    profilePictureUrl: string | null;
    platform: Platform;
    watchUrl: string | null;
    sourceSnippet: string | null;
  }>;
  meta: {
    cached: boolean;
    cachedAt: string | null;
    videoCount: number;
    couponCount: number;
    source: "database-cache";
  };
}
