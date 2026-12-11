import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/35 focus-visible:ring-offset-2 focus-visible:ring-offset-alabaster disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-forest text-white shadow-[0_1px_0_rgba(0,0,0,0.08)] hover:bg-forest-deep",
        amber:
          "bg-amber-600 text-white shadow-[0_1px_0_rgba(0,0,0,0.08)] hover:bg-amber-700",
        outline:
          "border border-stone-300/90 bg-transparent text-ink hover:border-forest/40 hover:bg-sand/40",
        secondary:
          "bg-sage-soft text-forest-deep hover:bg-emerald-100",
        ghost:
          "text-stone-600 hover:bg-sand/45 hover:text-forest",
        soft:
          "border border-forest/15 bg-white/70 text-forest hover:border-forest/25 hover:bg-white",
        destructive: "bg-rose-700 text-white hover:bg-rose-800",
        link: "text-emerald-800 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-6 text-[15px]",
        xl: "h-14 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
