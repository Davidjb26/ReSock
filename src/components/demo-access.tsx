"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  Loader2,
  LogIn,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { loginDemoAccount } from "@/actions/auth";
import {
  DEMO_COMPANY_EMAIL,
  DEMO_INDIVIDUAL_EMAIL,
  DEMO_PASSWORD,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/types";

const DEMOS: {
  role: Role;
  title: string;
  subtitle: string;
  email: string;
  description: string;
  perks: string[];
  icon: typeof Building2;
}[] = [
  {
    role: "COMPANY",
    title: "Empresa demo",
    subtitle: "Alimenta Dominicana SRL",
    email: DEMO_COMPANY_EMAIL,
    description: "La cuenta que ya está abierta en la app.",
    perks: ["Publica lotes B2B", "Dona stock a entidades", "Gestiona solicitudes"],
    icon: Building2,
  },
  {
    role: "INDIVIDUAL",
    title: "Persona demo",
    subtitle: "Lucía Gómez",
    email: DEMO_INDIVIDUAL_EMAIL,
    description: "Para probar las reservas gratuitas.",
    perks: ["Reserva gratis", "Ticket QR de recogida", "Sigue tu impacto"],
    icon: UserRound,
  },
];

export function DemoAccess() {
  const router = useRouter();
  const [loading, setLoading] = useState<Role | null>(null);

  async function enterDemo(role: Role) {
    setLoading(role);
    const result = await loginDemoAccount(role);

    if (!result.ok) {
      toast.error(result.error);
      setLoading(null);
      return;
    }

    toast.success("Sesión demo iniciada", {
      description:
        role === "COMPANY"
          ? "Explorando como Alimenta Dominicana SRL"
          : "Explorando como Lucía Gómez.",
    });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <section className="container-page mt-20">
      <div className="relative overflow-hidden rounded-xl border border-stone-200/80 bg-sand/35 p-6 sm:p-9 lg:p-10">
        <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Acceso demo</p>
            <h2 className="mt-3 font-serif text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-forest sm:text-[38px]">
              Pruébalo sin crear nada.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
              La cuenta de empresa ya está abierta por defecto. Entra como
              empresa o como persona y recorre toda la app con datos reales de
              ejemplo.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-stone-200/80 bg-white/70 px-3 py-1.5 text-[10.5px] font-medium text-forest">
              <LogIn className="h-3 w-3 text-amber-700" />
              Contraseña demo:{" "}
              <span className="font-mono font-semibold">{DEMO_PASSWORD}</span>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
              >
                Ir al login completo
                <ArrowRight className="h-3 w-3" />
              </Link>
              <Link
                href="/registro"
                className="font-semibold text-stone-500 hover:text-emerald-800"
              >
                o crear mi cuenta
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {DEMOS.map((demo) => {
              const Icon = demo.icon;
              const isLoading = loading === demo.role;

              return (
                <div
                  key={demo.role}
                  className="flex flex-col rounded-lg border border-stone-200/80 bg-white/80 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-md bg-sand/60 text-forest">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-forest">
                        {demo.title}
                      </p>
                      <p className="text-[10.5px] text-stone-500">
                        {demo.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
                    {demo.description}
                  </p>

                  <div className="mt-3 space-y-1">
                    {demo.perks.map((perk) => (
                      <p
                        key={perk}
                        className="flex items-center gap-1.5 text-[10.5px] text-stone-600"
                      >
                        <Check className="h-3 w-3 text-emerald-600" />
                        {perk}
                      </p>
                    ))}
                  </div>

                  <p className="mt-3 truncate rounded-md bg-stone-50 px-2.5 py-1.5 text-[10px] text-stone-500">
                    {demo.email}
                  </p>

                  <Button
                    type="button"
                    size="sm"
                    disabled={loading !== null}
                    onClick={() => enterDemo(demo.role)}
                    className="mt-3 w-full"
                  >
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogIn className="h-3.5 w-3.5" />
                    )}
                    {isLoading
                      ? "Entrando…"
                      : demo.role === "COMPANY"
                        ? "Entrar como empresa"
                        : "Entrar como persona"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
