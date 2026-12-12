"use client";

import { UserButton } from "@clerk/nextjs";
import { LogOut } from "kubai-icons-react/line";
import type { User } from "@/lib/types";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function DashboardAccountFooter({
  user,
  onFallbackSignOut,
}: {
  user: User;
  onFallbackSignOut: () => void;
}) {
  if (clerkEnabled) {
    return (
      <div className="flex items-center gap-2.5">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "h-7 w-7",
            },
          }}
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#111111]">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-neutral-400">{user.email}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-2.5 flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-[11px] font-semibold uppercase text-white">
          {user.name.slice(0, 2)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#111111]">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-neutral-400">{user.email}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onFallbackSignOut}
        className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-neutral-500 transition-colors hover:bg-black/[0.04] hover:text-[#111111] cursor-pointer"
      >
        <LogOut size={13} strokeWidth={1.8} />
        Sign out
      </button>
    </>
  );
}
