import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta · Empresa o individual",
  description:
    "Crea tu cuenta de empresa para vender y donar excedentes, o tu cuenta individual para reservar donaciones gratuitas.",
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RegisterPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const tipo = typeof params.tipo === "string" ? params.tipo : undefined;
  const initialRole = tipo === "individual" ? "INDIVIDUAL" : "COMPANY";

  return (
    <div className="hero-mesh relative overflow-hidden">
      <div className="container-page relative py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-500 transition hover:text-emerald-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al inicio
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:underline"
            >
              ¿Ya tienes cuenta? Inicia sesión
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-5">
            <h1 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] text-forest sm:text-[42px]">
              Crea tu cuenta en ReStock
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
              Elige desde el principio cómo vas a usar la plataforma: una cuenta
              de empresa para vender y donar excedentes, o una cuenta individual
              para reservar donaciones gratuitas.
            </p>
          </div>

          <div className="surface-card mt-7 rounded-[24px] bg-white/90 p-5 backdrop-blur sm:p-7">
            <RegisterForm initialRole={initialRole} />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Building2,
                title: "Cuenta de empresa",
                text: "Vende lotes B2B o dona stock con trazabilidad.",
              },
              {
                icon: UserRound,
                title: "Cuenta individual",
                text: "Reserva donaciones gratuitas y recibe tu ticket QR.",
              },
              {
                icon: HeartHandshake,
                title: "Entidades sociales",
                text: "Las donaciones de alimentos se dirigen a fundaciones, residencias y comedores.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-stone-200/70 bg-white/70 p-4"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  <item.icon className="h-4 w-4" />
                </span>
                <p className="mt-2.5 text-xs font-semibold text-forest">
                  {item.title}
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-stone-500">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3.5 text-[11px] leading-relaxed text-emerald-900/80">
            <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <p>
              Cada cuenta mantiene su tipo. Si necesitas vender y reservar
              donaciones, puedes crear cuentas separadas con emails distintos.
            </p>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-stone-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Demo interactiva · Los datos y las cuentas son ficticios
          </p>
        </div>
      </div>
    </div>
  );
}
