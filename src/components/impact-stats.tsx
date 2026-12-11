import { formatNumber } from "@/lib/utils";
import type { ImpactSummary } from "@/lib/types";

export function ImpactStats({ impact }: { impact: ImpactSummary }) {
  const stats = [
    {
      label: "Toneladas salvadas",
      value: formatNumber(impact.tonsSaved, 1),
      suffix: "t",
      detail: "de excedentes reincorporados",
    },
    {
      label: "Empresas activas",
      value: formatNumber(impact.companiesCount),
      suffix: "",
      detail: "verificadas en distintas provincias",
    },
    {
      label: "Donaciones entregadas",
      value: formatNumber(impact.donationsDelivered),
      suffix: "",
      detail: "artículos con segunda vida",
    },
    {
      label: "CO₂ evitado",
      value: formatNumber(impact.co2Saved),
      suffix: "kg",
      detail: "emisiones que no llegan a la atmósfera",
    },
  ];

  return (
    <div className="surface-card overflow-hidden rounded-lg">
      <div className="flex flex-col gap-1 border-b border-stone-200/70 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="eyebrow text-stone-500">Impacto colectivo</p>
        <p className="text-[11px] text-stone-500">
          Datos verificados de la plataforma
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-5 py-5 ${
              index > 0 ? "lg:border-l lg:border-stone-200/70" : ""
            } ${index === 2 ? "sm:border-t sm:border-stone-200/70 lg:border-t-0" : ""} ${
              index === 3 ? "sm:border-t sm:border-stone-200/70 lg:border-t-0" : ""
            }`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-[30px] font-medium leading-none tracking-tight tabular-nums text-forest">
              {stat.value}
              {stat.suffix && (
                <span className="ml-1 font-sans text-sm font-semibold text-amber-700">
                  {stat.suffix}
                </span>
              )}
            </p>
            <p className="mt-1.5 text-[11px] leading-snug text-stone-500">
              {stat.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
