"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0061ef]/25 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0061ef] text-white shadow-[0_2px_0_rgba(65,61,69,0.18)] hover:bg-[#0052cc]",
        dark: "bg-[#2d2c2b] text-white shadow-[0_2px_0_rgba(65,61,69,0.2)] hover:bg-[#44423f]",
        outline:
          "border border-[#e2ded9] bg-white text-[#2d2c2b] hover:bg-[#f9f4f2]",
        ghost: "text-[#44423f] hover:bg-[#f9f4f2] hover:text-[#2d2c2b]",
        destructive:
          "border border-[#e2ded9] bg-white text-[#63605d] hover:border-red-200 hover:bg-red-50 hover:text-red-600",
      },
      size: {
        default: "h-9 px-3.5 py-2",
        sm: "h-8 px-3 py-1.5",
        lg: "h-10 px-4 py-2.5 text-sm",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
