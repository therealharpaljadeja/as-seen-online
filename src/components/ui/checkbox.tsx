"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "kubai-icons-react/line";
import { cn } from "@/lib/utils";

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border border-[#c6c1b9] bg-white shadow-[0_1px_1px_rgba(45,44,43,0.04)] transition-all outline-none hover:border-[#0061ef] focus-visible:ring-2 focus-visible:ring-[#0061ef]/25 data-[state=checked]:border-[#0061ef] data-[state=checked]:bg-[#0061ef] data-[state=checked]:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <Check size={11} strokeWidth={2.6} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;
