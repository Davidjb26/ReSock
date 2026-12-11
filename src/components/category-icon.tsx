import {
  Apple,
  Armchair,
  BadgeCheck,
  Cpu,
  HardHat,
  Package,
  Shirt,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Alimentos: Apple,
  Textil: Shirt,
  Construcción: HardHat,
  Electrónica: Cpu,
  Mobiliario: Armchair,
};

export function CategoryIcon({
  category,
  className,
}: {
  category: string;
  className?: string;
}) {
  const Icon = ICONS[category] ?? Package;
  return <Icon className={cn("h-5 w-5", className)} strokeWidth={1.8} />;
}

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <span
      title="Empresa verificada"
      className={cn("inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700", className)}
    >
      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
      <span className="hidden sm:inline">Verificada</span>
    </span>
  );
}
