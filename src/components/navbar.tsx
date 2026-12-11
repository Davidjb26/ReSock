import Link from "next/link";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Plus,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { MobileMenu } from "@/components/mobile-menu";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getAuthState } from "@/lib/session";
import { logoutAccount } from "@/actions/auth";

export async function Navbar() {
  const { user, isDemo } = await getAuthState();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-alabaster/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#151713]/85">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle className="hidden md:inline-flex" />

          {isDemo ? (
            <div className="hidden items-center gap-2 md:flex">
              <Button asChild size="sm" variant="ghost" className="h-9">
                <Link href="/login">Iniciar sesión</Link>
              </Button>
              <Button asChild size="sm" className="h-9 rounded-md px-4">
                <Link href="/registro">Crear cuenta</Link>
              </Button>
            </div>
          ) : (
            <>
              <form action={logoutAccount} className="hidden md:block">
                <button
                  type="submit"
                  className="grid h-9 w-9 place-items-center rounded-md text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-emerald-100/60 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </form>

              <Link
                href="/dashboard"
                className="group hidden items-center gap-2.5 rounded-md border border-transparent py-1 pl-1 pr-2 transition-colors hover:border-stone-200 hover:bg-white dark:hover:border-white/10 dark:hover:bg-white/5 sm:flex"
                title="Ir a mi panel"
              >
                <Avatar src={user.avatar} name={user.name} className="h-8 w-8" />
                <span className="hidden max-w-[130px] leading-tight xl:block">
                  <span className="block truncate text-[12px] font-semibold text-forest dark:text-emerald-50">
                    {user.name}
                  </span>
                  <span className="block truncate text-[10px] text-stone-500 dark:text-emerald-100/55">
                    {user.companyName ?? "Persona individual"}
                  </span>
                </span>
                <LayoutDashboard className="hidden h-3.5 w-3.5 text-stone-400 transition-colors group-hover:text-emerald-700 xl:block" />
              </Link>

              {user.role === "COMPANY" && (
                <Button asChild size="sm" className="hidden h-9 rounded-md px-4 md:inline-flex">
                  <Link href="/publicar">
                    <Plus className="h-3.5 w-3.5" /> Publicar
                  </Link>
                </Button>
              )}
            </>
          )}

          <MobileMenu
            isDemo={isDemo}
            user={{
              name: user.name,
              role: user.role,
              companyName: user.companyName,
              avatar: user.avatar,
              location: user.location,
            }}
          />
        </div>
      </div>
    </header>
  );
}
