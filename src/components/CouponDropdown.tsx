"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Tag,
} from "kubai-icons-react/line";
import { PlatformIcon, platformLabel } from "@/components/PlatformIcon";
import type { Platform, WallTheme } from "@/lib/types";

export interface CouponDropdownItem {
  id: string;
  code: string;
  discountText: string | null;
  profileHandle: string;
  profileDisplayName?: string | null;
  profilePictureUrl?: string | null;
  platform: Platform;
  watchUrl: string | null;
  sourceSnippet?: string | null;
}

export function CouponDropdown({
  coupons,
  productName,
  theme = "light",
  defaultOpen = false,
}: {
  coupons: CouponDropdownItem[];
  productName: string;
  theme?: WallTheme;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isDark = theme === "dark";

  function handleCopy(item: CouponDropdownItem) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(item.code).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 1800);
  }

  if (coupons.length === 0) {
    return (
      <div
        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
          isDark
            ? "border-white/10 bg-[#111113] text-white"
            : "border-[#e2ded9] bg-white text-[#2d2c2b]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
              isDark
                ? "bg-[#ffce00]/20 text-[#ffce00]"
                : "bg-[#ffce00] text-[#2d2c2b]"
            }`}
          >
            <Tag size={14} strokeWidth={1.8} />
          </span>
          <span className="truncate text-xs font-semibold tracking-tight sm:text-sm">
            Creator Coupon Codes
          </span>
        </div>
        <span
          className={`shrink-0 text-xs ${
            isDark ? "text-neutral-400" : "text-[#63605d]"
          }`}
        >
          No codes yet
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full overflow-hidden rounded-xl border transition-colors ${
        isDark
          ? "border-white/10 bg-[#111113] text-white"
          : "border-[#e2ded9] bg-white text-[#2d2c2b]"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0061ef]/40 transition-colors cursor-pointer ${
          isDark ? "hover:bg-white/[0.03]" : "hover:bg-[#f9f4f2]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
              isDark
                ? "bg-[#ffce00]/20 text-[#ffce00]"
                : "bg-[#ffce00] text-[#2d2c2b]"
            }`}
          >
            <Tag size={14} strokeWidth={1.8} />
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-semibold tracking-tight sm:text-sm">
              Creator Coupon Codes
            </span>
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                isDark
                  ? "bg-white/10 text-neutral-300"
                  : "bg-[#f9f4f2] text-[#63605d]"
              }`}
            >
              {coupons.length}
            </span>
          </div>
        </div>

        <ChevronDown
          size={16}
          strokeWidth={1.8}
          className={`shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${isDark ? "text-neutral-400" : "text-[#63605d]"}`}
        />
      </button>

      {open && (
        <div
          className={`border-t ${
            isDark
              ? "divide-y divide-white/[0.08] border-white/[0.08]"
              : "divide-y divide-[#e2ded9] border-[#e2ded9]"
          }`}
        >
          {coupons.map((item) => {
            const copied = copiedId === item.id;
            return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.profilePictureUrl ? (
                      <img
                        src={item.profilePictureUrl}
                        alt={item.profileHandle}
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 shrink-0 rounded-full object-cover bg-neutral-200"
                      />
                    ) : (
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold uppercase ${
                          isDark
                            ? "bg-white/10 text-white"
                            : "bg-[#111111] text-white"
                        }`}
                      >
                        {item.profileHandle.slice(0, 2)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-xs font-semibold">
                          @{item.profileHandle}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                            isDark
                              ? "bg-white/10 text-neutral-300"
                              : "bg-neutral-100 text-neutral-600"
                          }`}
                        >
                          <PlatformIcon platform={item.platform} className="h-2.5 w-2.5" />
                          {platformLabel(item.platform)}
                        </span>
                        {item.discountText && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                              isDark
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {item.discountText}
                          </span>
                        )}
                      </div>
                      {item.watchUrl && (
                        <a
                          href={item.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-0.5 inline-flex items-center gap-1 text-[11px] transition-colors ${
                            isDark
                              ? "text-neutral-400 hover:text-white"
                              : "text-neutral-500 hover:text-[#111111]"
                          }`}
                        >
                          Watch creator video
                          <ExternalLink size={10} strokeWidth={1.8} />
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      copied
                        ? isDark
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : isDark
                          ? "border-white/15 bg-white/[0.04] text-white hover:bg-white/10"
                          : "border-black/[0.1] bg-[#FAFAFA] text-[#111111] hover:bg-neutral-100"
                    }`}
                  >
                    <span className="font-mono font-semibold tracking-wide">
                      {item.code}
                    </span>
                    {copied ? (
                      <Check size={13} strokeWidth={2} />
                    ) : (
                      <Copy size={13} strokeWidth={1.8} className="opacity-70" />
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
