import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  HeartHandshake,
  KeyRound,
  Leaf,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description:
    "Entra en tu cuenta de ReStock para vender excedentes, donar stock o reservar donaciones gratuitas. Prueba la demo con las cuentas de empresa y persona.",
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <div className="hero-mesh relative overflow-hidden">
      <div className="container-page relative py-10 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-500 transition hover:text-emerald-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al inicio
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div className="surface-card rounded-[24px] bg-white/90 p-5 backdrop-blur sm:p-7">
              <h1 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] text-forest sm:text-[38px]">
                Hola de nuevo
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                Inicia sesión con tu email o entra directamente con una de las
                cuentas demo. Tu tipo de cuenta se mantiene tal y como lo
                elegiste al registrarte.
              </p>

              <div className="mt-6">
                <LoginForm next={next} />
              </div>
            </div>

            <aside className="relative overflow-hidden rounded-[28px] bg-forest p-6 text-emerald-50 shadow-[0_24px_60px_-40px_rgba(6,78,59,0.7)] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(ellipse 60% 60% at 100% 0%, rgba(16,185,129,0.35), transparent 65%), radial-gradient(ellipse 50% 50% at 0% 100%, rgba(245,158,11,0.14), transparent 60%)",
                }}
              />

              <div className="relative">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> Cuentas de demostración
                </p>
                <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.03em] text-white">
                  La demo ya está abierta. Entra y cámbiala cuando quieras.
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-emerald-100/70">
                  La cuenta de empresa de Alimenta Dominicana es la que se muestra por
                  defecto. Desde aquí puedes entrar como empresa o como persona,
                  y volver a salir sin perder los datos de ejemplo.
                </p>

                <div className="mt-6 space-y-3">
                  {[
                    {
                      icon: Building2,
                      title: "Cuenta de empresa demo",
                      text: "Publica lotes B2B, dona stock y revisa solicitudes.",
                    },
                    {
                      icon: UserRound,
                      title: "Cuenta individual demo",
                      text: "Reserva donaciones gratuitas y recibe tu ticket QR.",
                    },
                    {
                      icon: KeyRound,
                      title: "También con contraseña",
                      text: "Crea tu cuenta o usa el formulario con tu email.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-emerald-200 ring-1 ring-white/10">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-100/60">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-100">
                    <Check className="h-3.5 w-3.5 text-emerald-300" /> Cuenta demo
                    de empresa abierta
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-100/60">
                    Alimenta Dominicana · marta@alimentanorte.do
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <Button
                    asChild
                    size="lg"
                    className="bg-white text-forest hover:bg-emerald-50"
                  >
                    <Link href="/registro">
                      Crear cuenta <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Link
                    href="/donaciones"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-emerald-50 transition hover:bg-white/10"
                  >
                    <HeartHandshake className="h-3.5 w-3.5" />
                    Explorar donaciones
                  </Link>
                </div>

                <p className="mt-6 flex items-start gap-1.5 text-[10px] leading-relaxed text-emerald-100/40">
                  <Leaf className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300" />
                  Demo interactiva. Los datos, cuentas y contraseñas son
                  ficticios y no deben usarse en un entorno real.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
