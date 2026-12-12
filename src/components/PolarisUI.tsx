"use client";

import type { ReactNode } from "react";

export type PolarisTone = "success" | "info" | "warning" | "neutral";

const TONE_STYLES: Record<PolarisTone, { bg: string; text: string; dot?: string }> = {
  success: {
    bg: "bg-[#CDFEE1]",
    text: "text-[#0C5132]",
    dot: "bg-[#047B5D]",
  },
  info: {
    bg: "bg-[#ffe9eb]",
    text: "text-[#ff5065]",
    dot: "bg-[#ff5065]",
  },
  warning: {
    bg: "bg-[#FFE6B5]",
    text: "text-[#5E4200]",
    dot: "bg-[#B98900]",
  },
  neutral: {
    bg: "bg-[#f4f4f8]",
    text: "text-[#666666]",
  },
};

export function PolarisCard({
  children,
  className = "",
  padding = "p-5",
}: {
  children: ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-[#e6e6ec] bg-white shadow-[0_5px_25px_rgba(38,42,62,0.06)] ${padding} ${className}`}
    >
      {children}
    </section>
  );
}

export function PolarisBadge({
  children,
  tone = "neutral",
  dot = false,
}: {
  children: ReactNode;
  tone?: PolarisTone;
  dot?: boolean;
}) {
  const s = TONE_STYLES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${s.bg} ${s.text}`}
    >
      {dot && s.dot && <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />}
      {children}
    </span>
  );
}

export function PolarisButton({
  children,
  variant = "secondary",
  onClick,
  href,
  target,
  disabled,
  className = "",
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "plain";
  onClick?: () => void;
  href?: string;
  target?: string;
  disabled?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-[#ff5065] text-white hover:bg-[#ff5c35]"
      : variant === "secondary"
        ? "border border-[#e6e6ec] bg-white text-[#0e0f10] hover:bg-[#f4f4f8]"
        : "text-[#005BD3] hover:underline px-1.5 py-1";

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        className={`${base} ${styles} ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
