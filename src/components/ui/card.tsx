import * as React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border border-[#e2ded9] bg-white shadow-[0_1px_3px_rgba(45,44,43,0.05)]",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";
