"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/donaciones", label: "Donaciones" },
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#impacto", label: "Impacto" },
];

export function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <>
      {LINKS.map((link) => {
        const isActive =
          !link.href.includes("#") &&
          (pathname === link.href || pathname.startsWith(`${link.href}/`));

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              mobile
                ? "flex items-center justify-between rounded-md px-3 py-3 text-[15px] font-medium text-stone-700 transition-colors hover:bg-sand/40 hover:text-forest dark:text-emerald-50/80 dark:hover:bg-white/5 dark:hover:text-white"
                : "relative rounded-md px-3 py-2 text-[13px] font-medium text-stone-600 transition-colors hover:text-forest dark:text-emerald-100/65 dark:hover:text-emerald-50",
              !mobile && isActive && "text-forest dark:text-emerald-50",
            )}
          >
            {link.label}
            {!mobile && isActive && (
              <span className="absolute inset-x-3 -bottom-[21px] h-px bg-forest dark:bg-emerald-300" />
            )}
            {mobile && (
              <span className="text-stone-300 dark:text-emerald-100/30">→</span>
            )}
          </Link>
        );
      })}
    </>
  );
}
