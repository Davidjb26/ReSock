import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function TrustedBadge({ className }: { className?: string }) {
  return (
    <span
      title="Empresa con datos fiscales verificados"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50/80 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700",
        className,
      )}
    >
      <ShieldCheck className="h-3 w-3" />
      RNC verificado
    </span>
  );
}
