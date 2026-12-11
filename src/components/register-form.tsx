"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Lock,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { registerAccount } from "@/actions/auth";
import {
  registrationSchema,
  type RegistrationValues,
} from "@/lib/validations";
import { PROVINCES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Role } from "@/lib/types";

const ACCOUNT_TYPES: {
  role: Role;
  title: string;
  badge: string;
  description: string;
  perks: string[];
  icon: typeof Building2;
}[] = [
  {
    role: "COMPANY",
    title: "Cuenta de empresa",
    badge: "Vender y donar",
    description:
      "Para empresas, distribuidoras y comercios con excedentes de inventario.",
    perks: [
      "Publica lotes B2B con precio de liquidación",
      "Dona stock a fundaciones y entidades sociales",
      "Recibe solicitudes y factura con RNC",
    ],
    icon: Building2,
  },
  {
    role: "INDIVIDUAL",
    title: "Cuenta individual",
    badge: "Reservar donaciones",
    description:
      "Para personas que quieren dar una segunda vida a artículos gratuitos.",
    perks: [
      "Reserva donaciones gratuitas cerca de ti",
      "Recibe tu ticket QR de recogida",
      "Sigue el impacto de cada artículo rescatado",
    ],
    icon: UserRound,
  },
];

export function RegisterForm({ initialRole }: { initialRole: Role }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    mode: "onBlur",
    defaultValues: {
      role: initialRole,
      name: "",
      email: "",
      location: "Distrito Nacional",
      phone: "",
      companyName: "",
      taxId: "",
      password: "",
      confirmPassword: "",
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const role = watch("role");
  const isCompany = role === "COMPANY";

  function selectRole(next: Role) {
    if (next === role) return;
    setValue("role", next, { shouldValidate: false });
    setValue("companyName", "");
    setValue("taxId", "");
    setServerError(null);
  }

  async function onSubmit(values: RegistrationValues) {
    setServerError(null);
    const result = await registerAccount(values);

    if (!result.ok) {
      setServerError(result.error);
      toast.error(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      toast.success("Cuenta creada", {
        description: "Revisa tu email para confirmar la cuenta antes de entrar.",
      });
      router.push("/login");
      return;
    }

    toast.success(
      isCompany ? "Cuenta de empresa creada" : "Cuenta individual creada",
      {
        description: isCompany
          ? "Ya puedes publicar lotes y donaciones."
          : "Ya puedes reservar donaciones gratuitas.",
      },
    );
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("role")} />

      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
        {ACCOUNT_TYPES.map((account) => {
          const active = role === account.role;
          const Icon = account.icon;

          return (
            <button
              key={account.role}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => selectRole(account.role)}
              className={cn(
                "relative rounded-2xl border p-5 text-left transition-all",
                active
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600/20"
                  : "border-stone-200 bg-white hover:border-emerald-200",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-xl",
                    active
                      ? "bg-forest text-white"
                      : "bg-stone-100 text-stone-500",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "grid h-5 w-5 place-items-center rounded-full border",
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-stone-300 bg-white text-transparent",
                  )}
                >
                  <Check className="h-3 w-3" />
                </span>
              </div>

              <p className="mt-3 text-sm font-semibold text-forest">
                {account.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                {account.description}
              </p>

              <div className="mt-3 space-y-1.5 border-t border-stone-200/70 pt-3">
                {account.perks.map((perk) => (
                  <p
                    key={perk}
                    className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-stone-600"
                  >
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                    {perk}
                  </p>
                ))}
              </div>

              <span className="mt-3 inline-flex rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-100">
                {account.badge}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-stone-50 px-3 py-2.5 text-[11px] leading-relaxed text-stone-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
        El tipo de cuenta se elige aquí y no se puede cambiar después. Empresa
        vende y dona; individual reserva donaciones.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {isCompany && (
          <>
            <div className="sm:col-span-2">
              <Label htmlFor="companyName">Nombre de la empresa</Label>
              <Input
                id="companyName"
                {...register("companyName")}
                placeholder="Ej. Alimenta Dominicana SRL"
                className="mt-1.5"
                aria-invalid={Boolean(errors.companyName)}
              />
              <FieldError message={errors.companyName?.message} />
            </div>
            <div>
              <Label htmlFor="taxId">RNC</Label>
              <Input
                id="taxId"
                {...register("taxId")}
                placeholder="1-01-12345-6"
                className="mt-1.5"
                aria-invalid={Boolean(errors.taxId)}
              />
              <FieldError message={errors.taxId?.message} />
            </div>
            <div>
              <Label htmlFor="name">Persona de contacto</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Ej. Marta Ruiz"
                className="mt-1.5"
                aria-invalid={Boolean(errors.name)}
              />
              <FieldError message={errors.name?.message} />
            </div>
          </>
        )}

        {!isCompany && (
          <div className="sm:col-span-2">
            <Label htmlFor="name">Nombre completo</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="Ej. Lucía Gómez"
              className="mt-1.5"
              aria-invalid={Boolean(errors.name)}
            />
            <FieldError message={errors.name?.message} />
          </div>
        )}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...register("email")}
            placeholder="tu@email.com"
            className="mt-1.5"
            aria-invalid={Boolean(errors.email)}
          />
          <FieldError message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="phone">
            Teléfono{" "}
            <span className="font-normal text-stone-400">(opcional)</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            {...register("phone")}
            placeholder="+34 600 000 000"
            className="mt-1.5"
            aria-invalid={Boolean(errors.phone)}
          />
          <FieldError message={errors.phone?.message} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="location">Provincia</Label>
          <Select id="location" {...register("location")} className="mt-1.5">
            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </Select>
          <FieldError message={errors.location?.message} />
        </div>

        <div>
          <Label htmlFor="password" className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-stone-400" /> Contraseña
          </Label>
          <div className="relative mt-1.5">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              {...register("password")}
              placeholder="Mínimo 8 caracteres"
              className="pr-11"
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

        <div>
          <Label htmlFor="confirmPassword">Repite la contraseña</Label>
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            {...register("confirmPassword")}
            placeholder="Vuelve a escribirla"
            className="mt-1.5"
            aria-invalid={Boolean(errors.confirmPassword)}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
      </div>

      {serverError && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        size="xl"
        disabled={isSubmitting}
        className="mt-6 w-full"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isCompany ? (
          <Store className="h-4 w-4" />
        ) : (
          <HeartHandshake className="h-4 w-4" />
        )}
        {isSubmitting
          ? "Creando cuenta…"
          : isCompany
            ? "Crear cuenta de empresa"
            : "Crear cuenta individual"}
        {!isSubmitting && <ArrowRight className="h-4 w-4" />}
      </Button>

      <p className="mt-5 text-center text-xs text-stone-500">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-700 hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-stone-400">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        Demo interactiva · Los datos y las cuentas son ficticios
      </p>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[11px] font-medium text-rose-600">{message}</p>;
}
