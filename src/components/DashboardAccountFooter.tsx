"use client";

import { useEffect, useRef, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { ChevronUp, LogOut } from "kubai-icons-react/line";
import type { User } from "@/lib/types";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function DashboardAccountFooter({
  user,
  onFallbackSignOut,
}: {
  user: User;
  onFallbackSignOut: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  if (clerkEnabled) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[#e2ded9] bg-[#f9f4f2]/70 px-2.5 py-2">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "h-8 w-8",
            },
          }}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-[#2d2c2b]">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-[#63605d]">{user.email}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      {menuOpen && (
        <div
          role="menu"
          className="absolute inset-x-0 bottom-full z-30 mb-2 overflow-hidden rounded-xl border border-[#e2ded9] bg-white p-1.5 shadow-[0_8px_24px_rgba(45,44,43,0.12)]"
        >
          <div className="border-b border-[#e2ded9] px-2.5 py-2">
            <p className="truncate text-xs font-semibold text-[#2d2c2b]">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-[#63605d]">{user.email}</p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onFallbackSignOut();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#44423f] transition-colors hover:bg-[#f9f4f2] hover:text-[#2d2c2b] cursor-pointer"
            >
              <LogOut size={13} strokeWidth={1.8} />
              Sign out
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer ${
          menuOpen
            ? "border-[#c6c1b9] bg-[#f9f4f2]"
            : "border-transparent hover:border-[#e2ded9] hover:bg-[#f9f4f2]/80"
        }`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2d2c2b] text-[11px] font-semibold tracking-tight text-white">
          {getInitials(user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-[#2d2c2b]">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-[#63605d]">{user.email}</p>
        </div>
        <ChevronUp
          size={14}
          strokeWidth={1.8}
          className={`shrink-0 text-[#63605d] transition-transform duration-150 ${
            menuOpen ? "rotate-180 text-[#2d2c2b]" : ""
          }`}
        />
      </button>
    </div>
  );
}
