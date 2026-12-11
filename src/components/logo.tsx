import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  inverted = false,
  className,
  href = "/",
}: {
  inverted?: boolean;
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="ReStock · Inicio"
    >
      <span
        className={cn(
          "grid h-9 w-9 place-items-center rounded-md font-serif text-[17px] leading-none transition-colors duration-200",
          inverted
            ? "bg-alabaster text-forest"
            : "bg-forest text-alabaster group-hover:bg-forest-deep",
        )}
      >
        R
      </span>
      <span
        className={cn(
          "font-serif text-[22px] font-medium leading-none tracking-[-0.02em]",
          inverted ? "text-white" : "text-forest",
        )}
      >
        ReStock<span className="text-amber-600">.</span>
      </span>
    </Link>
  );
}
