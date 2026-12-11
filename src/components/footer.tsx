import Link from "next/link";
import { ArrowUpRight, Leaf, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/logo";

const FOOTER_LINKS = {
  Marketplace: [
    { label: "Explorar lotes B2B", href: "/marketplace" },
    { label: "Donaciones disponibles", href: "/donaciones" },
    { label: "Publicar excedente", href: "/publicar" },
  ],
  Plataforma: [
    { label: "Cómo funciona", href: "/#como-funciona" },
    { label: "Nuestro impacto", href: "/#impacto" },
    { label: "Para empresas", href: "/#para-empresas" },
    { label: "Para personas", href: "/#para-personas" },
  ],
};

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-forest-deep text-emerald-50">
      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/65">
              El marketplace que convierte excedentes de inventario en
              oportunidades reales: venta B2B con propósito y donaciones
              gratuitas para la comunidad.
            </p>
            <div className="mt-6 space-y-2 text-xs text-emerald-100/55">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5" /> Santo Domingo · Santiago · Puerto Plata · La Romana
              </p>
              <a
                href="mailto:hola@restock.do"
                className="inline-flex items-center gap-2 transition-colors hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" /> hola@restock.do
              </a>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200/65">
                {title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-emerald-50/70 transition-colors hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200/65">
              Empieza hoy
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-emerald-50/70">
              Crea tu cuenta de empresa para vender o donar, o tu cuenta
              individual para reservar donaciones gratuitas.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href="/registro"
                className="inline-flex items-center gap-1.5 rounded-md bg-alabaster px-4 py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-white"
              >
                Crear cuenta
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold text-emerald-50 transition-colors hover:bg-white/10"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/publicar"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold text-emerald-50 transition-colors hover:bg-white/10"
              >
                Publicar excedente
              </Link>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-emerald-100/45">
              Demo interactiva. Los datos y las cuentas son ficticios.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11px] text-emerald-100/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ReStock · Marketplace circular</p>
          <p className="flex items-center gap-1.5">
            Hecho con propósito en República Dominicana
            <Leaf className="h-3 w-3 text-emerald-300" />
          </p>
        </div>
      </div>
    </footer>
  );
}
