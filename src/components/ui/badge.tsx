import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-none tracking-wide",
  {
    variants: {
      variant: {
        default: "border-emerald-200 bg-emerald-50 text-emerald-800",
        b2b: "border-transparent bg-forest text-white",
        donation: "border-emerald-300/70 bg-white/90 text-emerald-800 backdrop-blur",
        amber: "border-amber-200 bg-amber-50 text-amber-800",
        rose: "border-rose-200 bg-rose-50 text-rose-700",
        outline: "border-stone-200 bg-transparent text-stone-600",
        muted: "border-stone-200 bg-sand/40 text-stone-500",
        dark: "border-white/15 bg-white/10 text-white backdrop-blur",
        teal: "border-teal-200 bg-teal-50 text-teal-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
