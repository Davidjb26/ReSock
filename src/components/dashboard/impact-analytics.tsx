import {
  Building2,
  CloudSun,
  Gift,
  HeartHandshake,
  Leaf,
  Recycle,
  TrendingUp,
} from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { ImpactSummary, Role } from "@/lib/types";

const CATEGORY_COLORS: Record<string, string> = {
  Alimentos: "bg-emerald-500",
  Textil: "bg-teal-500",
  Construcción: "bg-amber-500",
  Electrónica: "bg-sky-500",
  Mobiliario: "bg-violet-500",
};

export function ImpactAnalytics({
  impact,
  role,
  pendingCount,
}: {
  impact: ImpactSummary;
  role: Role;
  pendingCount: number;
}) {
  const isCompany = role === "COMPANY";
  const maxKg = Math.max(
    1,
    ...impact.byCategory.map((entry) => entry.kg),
  );
  const sorted = [...impact.byCategory].sort((a, b) => b.kg - a.kg);

  const metrics = isCompany
    ? [
        {
          label: "Ingresos recuperados",
          value: formatCurrency(impact.moneyRecovered, { decimals: 0 }),
          detail: "de pedidos B2B confirmados o retirados",
          icon: TrendingUp,
          accent: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        },
        {
          label: "Residuo evitado",
          value: `${formatNumber(impact.tonsSaved, 2)} t`,
          detail: `${formatNumber(impact.kgSaved, 0)} kg reincorporados`,
          icon: Recycle,
          accent: "bg-teal-50 text-teal-700 ring-teal-100",
        },
        {
          label: "Donaciones entregadas",
          value: formatNumber(impact.donationsDelivered),
          detail: `${impact.donationsShared} solicitudes recibidas`,
          icon: HeartHandshake,
          accent: "bg-amber-50 text-amber-700 ring-amber-100",
        },
        {
          label: "CO₂ evitado",
          value: `${formatNumber(impact.co2Saved, 0)} kg`,
          detail: "emisiones que no llegan a la atmósfera",
          icon: CloudSun,
          accent: "bg-sky-50 text-sky-700 ring-sky-100",
        },
      ]
    : [
        {
          label: "Artículos rescatados",
          value: formatNumber(impact.donationsDelivered),
          detail: "donaciones recogidas en persona",
          icon: Gift,
          accent: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        },
        {
          label: "Residuo evitado",
          value: `${formatNumber(impact.kgSaved, 1)} kg`,
          detail: "gracias a tus reservas",
          icon: Recycle,
          accent: "bg-teal-50 text-teal-700 ring-teal-100",
        },
        {
          label: "CO₂ evitado",
          value: `${formatNumber(impact.co2Saved, 0)} kg`,
          detail: "emisiones que no llegan a la atmósfera",
          icon: CloudSun,
          accent: "bg-sky-50 text-sky-700 ring-sky-100",
        },
        {
          label: "Solicitudes activas",
          value: formatNumber(pendingCount),
          detail: "pendientes o confirmadas",
          icon: HeartHandshake,
          accent: "bg-amber-50 text-amber-700 ring-amber-100",
        },
      ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ${metric.accent}`}
            >
              <metric.icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </span>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-stone-400">
              {metric.label}
            </p>
            <p className="mt-1 text-[26px] font-extrabold leading-none tracking-tight tabular-nums text-forest">
              {metric.value}
            </p>
            <p className="mt-1.5 text-[10.5px] leading-snug text-stone-400">
              {metric.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                <Leaf className="h-3 w-3 text-emerald-600" /> Impacto por
                categoría
              </p>
              <h3 className="mt-1 text-base font-semibold text-forest">
                Dónde generas más valor
              </h3>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              {formatNumber(impact.kgSaved, 0)} kg
            </span>
          </div>

          {sorted.length > 0 ? (
            <div className="mt-5 space-y-4">
              {sorted.map((entry) => (
                <div key={entry.category}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-stone-600">
                      {entry.category}
                    </span>
                    <span className="flex items-center gap-2 tabular-nums text-stone-400">
                      {formatNumber(entry.kg, 0)} kg
                      {entry.amount > 0 && (
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(entry.amount, { compact: true })}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${CATEGORY_COLORS[entry.category] ?? "bg-emerald-500"}`}
                      style={{
                        width: `${Math.max(6, (entry.kg / maxKg) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-stone-200 bg-stone-50/60 px-4 py-8 text-center text-xs text-stone-400">
              Aún no hay transacciones registradas. Tu impacto aparecerá aquí en
              cuanto completes tu primera operación.
            </p>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-forest p-5 text-white sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 50% 60% at 100% 0%, rgba(16,185,129,0.35), transparent 60%), radial-gradient(ellipse 40% 50% at 0% 100%, rgba(245,158,11,0.15), transparent 60%)",
            }}
          />
          <div className="relative">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200">
              <Building2 className="h-3 w-3" /> Resumen de cuenta
            </p>
            <h3 className="mt-2 text-lg font-semibold leading-snug">
              {isCompany
                ? "Tu operación circular, en cifras"
                : "Tu impacto personal, en cifras"}
            </h3>

            <dl className="mt-5 space-y-3 text-xs">
              {[
                {
                  label: "Publicaciones activas",
                  value: formatNumber(impact.activeListings),
                },
                {
                  label: isCompany
                    ? "Solicitudes pendientes"
                    : "Solicitudes activas",
                  value: formatNumber(pendingCount),
                },
                {
                  label: "Interlocutores",
                  value: formatNumber(impact.companiesCount),
                },
                {
                  label: "Kg salvados",
                  value: formatNumber(impact.kgSaved, 1),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between border-b border-white/10 pb-2.5 text-emerald-50/75"
                >
                  <dt>{row.label}</dt>
                  <dd className="font-bold tabular-nums text-white">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-[10px] leading-relaxed text-emerald-100/55">
              Datos calculados a partir de tus transacciones no canceladas.
              Actualizado en tiempo real.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
