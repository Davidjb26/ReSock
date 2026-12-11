import { Building2, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

export function AccountBadge({
  role,
  demo = false,
  className,
}: {
  role: Role;
  demo?: boolean;
  className?: string;
}) {
  const isCompany = role === "COMPANY";
  const Icon = isCompany ? Building2 : UserRound;

  return (
    <span
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border bg-white px-3 text-[11px] font-semibold",
        demo
          ? "border-amber-200/80 text-amber-800"
          : "border-stone-200/80 text-stone-600",
        className,
      )}
      title={
        demo
          ? "Sesión demo · puedes iniciar sesión o crear tu cuenta"
          : isCompany
            ? "Cuenta de empresa · puede vender y donar"
            : "Cuenta individual · puede reservar donaciones"
      }
    >
      <Icon
        className={cn(
          "h-3.5 w-3.5",
          demo ? "text-amber-600" : "text-emerald-600",
        )}
      />
      {isCompany ? "Empresa" : "Individual"}
      {demo && (
        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700">
          demo
        </span>
      )}
    </span>
  );
}
