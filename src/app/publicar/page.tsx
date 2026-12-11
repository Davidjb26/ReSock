import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Gift,
  Leaf,
  Lock,
  PackageOpen,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PublishForm } from "@/components/publish-form";

export const metadata: Metadata = {
  title: "Publicar excedente · Vende o dona en 2 minutos",
  description:
    "Publica tu excedente de inventario como lote B2B con precio de liquidación o como donación gratuita para la comunidad.",
};

function defaultExpiry() {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
}

export default async function PublishPage() {
  const user = await getCurrentUser();

  if (user.role !== "COMPANY") {
    return (
      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-[30px] border border-stone-200/80 bg-white p-7 sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse 45% 60% at 100% 0%, rgba(16,185,129,0.14), transparent 60%), radial-gradient(ellipse 35% 45% at 0% 100%, rgba(245,158,11,0.12), transparent 60%)",
              }}
            />
            <div className="relative">
              <Badge variant="amber">
                <Lock className="h-3 w-3" /> Exclusivo empresas
              </Badge>
              <h1 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] text-forest sm:text-[40px]">
                Publicar excedentes es cosa de empresas.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                Estás usando una cuenta individual. Para vender lotes B2B o
                donar stock a la comunidad necesitas una cuenta de empresa con
                RNC verificado. El tipo de cuenta se elige al registrarte y no
                se cambia después.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: TrendingUp,
                    title: "Recupera valor",
                    text: "Convierte stock parado en liquidez con precios de liquidación.",
                  },
                  {
                    icon: Gift,
                    title: "Dona con impacto",
                    text: "Publica donaciones gratuitas y genera impacto social medible.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Operaciones seguras",
                    text: "Pedidos verificados, stock reservado y trazabilidad completa.",
                  },
                  {
                    icon: Leaf,
                    title: "Menos residuo",
                    text: "Cada lote rescatado evita kg de residuo y CO₂.",
                  },
                ].map((benefit) => (
                  <div
                    key={benefit.title}
                    className="flex gap-3 rounded-2xl border border-stone-200/70 bg-white/80 p-4"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                      <benefit.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-forest">
                        {benefit.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
                        {benefit.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/registro?tipo=empresa">
                    Crear cuenta de empresa <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/donaciones">
                    Explorar donaciones <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="border-b border-stone-200/70 bg-white/60">
        <div className="container-page py-9 sm:py-11">
          <nav className="flex items-center gap-2 text-[11px] text-stone-400">
            <Link href="/" className="transition hover:text-emerald-700">
              Inicio
            </Link>
            <span>/</span>
            <Link
              href="/dashboard?tab=publicaciones"
              className="transition hover:text-emerald-700"
            >
              Mi panel
            </Link>
            <span>/</span>
            <span className="font-medium text-stone-500">Publicar</span>
          </nav>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="b2b">
                  <Plus className="h-3 w-3" /> Nueva publicación
                </Badge>
                <Badge variant="outline">
                  <Building2 className="h-3 w-3 text-emerald-600" />
                  {user.companyName ?? user.name}
                </Badge>
                <Badge variant="default">
                  <ShieldCheck className="h-3 w-3" /> Empresa verificada
                </Badge>
              </div>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-forest sm:text-[46px]">
                Tu excedente,
                <br className="hidden sm:block" /> en el escaparate correcto.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-500 sm:text-[15px]">
                Vende como lote B2B o dona a la comunidad. Tú decides el precio,
                el mínimo y las condiciones. Nosotros ponemos la visibilidad y la
                trazabilidad.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { icon: Sparkles, value: "2 min", label: "para publicar" },
                { icon: PackageOpen, value: "3×", label: "más solicitudes" },
                { icon: Leaf, value: "100%", label: "circular" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-[92px] rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
                >
                  <stat.icon className="h-4 w-4 text-emerald-600" />
                  <p className="mt-2 text-lg font-extrabold tabular-nums tracking-tight text-forest">
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-stone-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/40 px-5 py-3.5 text-[11px] text-emerald-900/70">
          {[
            "Tú controlas el stock y las condiciones",
            "Pedidos y reservas verificados",
            "Puedes pausar tu publicación cuando quieras",
          ].map((text) => (
            <p key={text} className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              {text}
            </p>
          ))}
        </div>

        <PublishForm
          user={{
            name: user.name,
            companyName: user.companyName,
            avatar: user.avatar,
            location: user.location,
          }}
          defaultExpiry={defaultExpiry()}
        />
      </section>
    </div>
  );
}
