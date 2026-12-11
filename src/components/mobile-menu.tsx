"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, LogIn, LogOut, Menu, Plus, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { logoutAccount } from "@/actions/auth";
import type { Role } from "@/lib/types";

type MobileMenuUser = {
  name: string;
  role: Role;
  companyName: string | null;
  avatar: string | null;
  location: string;
};

export function MobileMenu({
  user,
  isDemo,
}: {
  user: MobileMenuUser;
  isDemo: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="flex items-center gap-1.5 lg:hidden">
        <ThemeToggle className="md:hidden" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 hover:text-forest dark:text-emerald-100/70 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] lg:hidden">
            <div
              className="absolute inset-0 animate-fade-in bg-emerald-950/45 backdrop-blur-[3px]"
              onClick={() => setOpen(false)}
            />
            <aside className="sheet-panel absolute right-0 top-0 flex h-dvh w-[88%] max-w-[390px] flex-col bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                <Logo />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 text-stone-500 transition hover:bg-stone-50 hover:text-forest"
                  aria-label="Cerrar menú"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="flex-1 overflow-y-auto px-4 py-5"
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a")) setOpen(false);
                }}
              >
                {isDemo ? (
                  <div className="mb-6 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                    <p className="text-[13px] font-semibold text-forest">
                      Empieza a usar ReStock
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-stone-500">
                      Inicia sesión o crea una cuenta para publicar excedentes y
                      gestionar tus reservas.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800"
                      >
                        <LogIn className="h-3 w-3" /> Iniciar sesión
                      </Link>
                      <Link
                        href="/registro"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800"
                      >
                        Crear cuenta
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 border-b border-stone-100 pb-5">
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-stone-50"
                    >
                      <Avatar
                        src={user.avatar}
                        name={user.name}
                        className="h-10 w-10"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-forest">
                          {user.name}
                        </span>
                        <span className="block truncate text-xs text-stone-500">
                          {user.companyName ?? "Cuenta individual"} · {user.location}
                        </span>
                      </span>
                      <LayoutDashboard className="h-4 w-4 text-stone-400" />
                    </Link>
                  </div>
                )}

                <nav className="flex flex-col gap-1">
                  <NavLinks mobile />
                </nav>

                <div className="mt-6 grid gap-2 border-t border-stone-100 pt-5">
                  {!isDemo && user.role === "COMPANY" && (
                    <Button asChild size="lg" className="w-full">
                      <Link href="/publicar">
                        <Plus className="h-4 w-4" /> Publicar excedente
                      </Link>
                    </Button>
                  )}

                  {isDemo ? (
                    <Button asChild size="lg" className="w-full">
                      <Link href="/login">
                        <LogIn className="h-4 w-4" /> Iniciar sesión
                      </Link>
                    </Button>
                  ) : (
                    <form action={logoutAccount}>
                      <Button
                        type="submit"
                        variant="outline"
                        size="lg"
                        className="w-full"
                      >
                        <LogOut className="h-4 w-4" /> Cerrar sesión
                      </Button>
                    </form>
                  )}

                  <Link
                    href="/donaciones"
                    className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-emerald-800"
                  >
                    Explorar donaciones gratuitas
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="border-t border-stone-100 px-6 py-4">
                <p className="text-[10px] leading-relaxed text-stone-400">
                  ReStock · Excedentes con segunda vida.
                </p>
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
