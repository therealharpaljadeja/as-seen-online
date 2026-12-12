"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "flex h-9 w-full rounded-lg border border-[#d0d0d0] bg-white px-3 py-2 text-sm text-[#2d2c2b] shadow-[0_1px_2px_rgba(45,44,43,0.03)] transition-all outline-none placeholder:text-[#63605d]/70 hover:border-[#c6c1b9] focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
