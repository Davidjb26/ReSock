"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { loginAccount, loginDemoAccount } from "@/actions/auth";
import { loginSchema, type LoginValues } from "@/lib/validations";
import {
  DEMO_COMPANY_EMAIL,
  DEMO_INDIVIDUAL_EMAIL,
  DEMO_PASSWORD,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type DemoRole = "COMPANY" | "INDIVIDUAL";

const DEMO_ACCOUNTS: {
  role: DemoRole;
  title: string;
  subtitle: string;
  email: string;
  icon: typeof Building2;
  perks: string;
}[] = [
  {
    role: "COMPANY",
    title: "Empresa demo",
    subtitle: "Alimenta Dominicana SRL",
    email: DEMO_COMPANY_EMAIL,
    icon: Building2,
    perks: "Vende lotes y dona stock",
  },
  {
    role: "INDIVIDUAL",
    title: "Persona demo",
    subtitle: "Lucía Gómez",
    email: DEMO_INDIVIDUAL_EMAIL,
    icon: UserRound,
    perks: "Reserva donaciones gratis",
  },
];

function safeNext(next?: string) {
  if (!next) return "/dashboard";
  if (!next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  return next;
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoRole | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    const result = await loginAccount(values);

    if (!result.ok) {
      setServerError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success(`Hola de nuevo, ${result.name.split(" ")[0]}`, {
      description:
        result.role === "COMPANY"
          ? "Has entrado con tu cuenta de empresa."
          : "Has entrado con tu cuenta individual.",
    });
    router.push(safeNext(next));
    router.refresh();
  }

  async function enterDemo(role: DemoRole) {
    setServerError(null);
    setDemoLoading(role);
    const result = await loginDemoAccount(role);

    if (!result.ok) {
      setServerError(result.error);
      toast.error(result.error);
      setDemoLoading(null);
      return;
    }

    toast.success("Sesión demo iniciada", {
      description:
        role === "COMPANY"
          ? "Explorando como Alimenta Dominicana SRL"
          : "Explorando como Lucía Gómez.",
    });
    router.push(safeNext(next));
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder="tu@email.com"
              className="pl-10"
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          <FieldError message={errors.email?.message} />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <span className="text-[10.5px] text-stone-400">
              Demo: {DEMO_PASSWORD}
            </span>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              {...register("password")}
              placeholder="Tu contraseña"
              className="px-10"
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
        </div>

        {serverError && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
            {serverError}
          </p>
        )}

        <Button
          type="submit"
          size="xl"
          disabled={isSubmitting || demoLoading !== null}
          className="mt-6 w-full"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {isSubmitting ? "Entrando…" : "Iniciar sesión"}
          {!isSubmitting && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-stone-200" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
          O entra en la demo
        </span>
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {DEMO_ACCOUNTS.map((account) => {
          const Icon = account.icon;
          const loading = demoLoading === account.role;

          return (
            <button
              key={account.role}
              type="button"
              disabled={demoLoading !== null || isSubmitting}
              onClick={() => enterDemo(account.role)}
              className={cn(
                "group rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40 disabled:pointer-events-none disabled:opacity-60",
              )}
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-forest">
                    {account.title}
                  </p>
                  <p className="truncate text-[10.5px] text-stone-500">
                    {account.subtitle}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 truncate text-[10px] text-stone-400">
                {account.email}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700">
                Entrar ahora
                <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-stone-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-stone-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
        La cuenta demo de empresa es la que se abre por defecto en la app. Puedes
        cambiar de cuenta o crear la tuya cuando quieras.
      </p>

      <p className="mt-5 text-center text-xs text-stone-500">
        ¿Todavía no tienes cuenta?{" "}
        <Link
          href="/registro"
          className="font-semibold text-emerald-700 hover:underline"
        >
          Crear una cuenta
        </Link>
      </p>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-stone-400">
        <HeartHandshake className="h-3.5 w-3.5 text-emerald-600" />
        Empresas que venden y donan · Personas que reservan
      </p>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[11px] font-medium text-rose-600">{message}</p>;
}
