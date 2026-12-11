import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
  inverted = false,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        <p
          className={cn(
            "eyebrow flex items-center gap-2.5",
            inverted ? "text-emerald-300" : "text-forest-soft",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-px w-7",
              inverted ? "bg-emerald-300/70" : "bg-forest/35",
            )}
          />
          {eyebrow}
        </p>
        <h2
          className={cn(
            "mt-3 font-serif text-[30px] font-medium leading-[1.12] tracking-[-0.02em] sm:text-[38px]",
            inverted ? "text-white" : "text-forest",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-3 max-w-xl text-sm leading-relaxed sm:text-[15px]",
              inverted ? "text-emerald-100/65" : "text-stone-600",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className={cn(
            "group inline-flex shrink-0 items-center gap-1.5 border-b pb-0.5 text-xs font-semibold transition-colors",
            inverted
              ? "border-white/30 text-white hover:border-white"
              : "border-forest/30 text-forest hover:border-forest",
          )}
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
