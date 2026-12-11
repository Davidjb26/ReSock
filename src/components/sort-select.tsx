"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, Loader2 } from "lucide-react";

export function SortSelect({
  options,
  value,
  basePath,
  params,
}: {
  options: readonly { value: string; label: string }[];
  value: string;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(nextSort: string) {
    const next = new URLSearchParams();
    for (const [key, param] of Object.entries({ ...params, sort: nextSort })) {
      if (param) next.set(key, param);
    }
    startTransition(() => {
      router.push(`${basePath}?${next.toString()}`, { scroll: false });
    });
  }

  return (
    <div className="relative inline-flex items-center">
      {isPending ? (
        <Loader2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 animate-spin text-stone-400" />
      ) : (
        <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-stone-400" />
      )}
      <select
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        className="h-9 appearance-none rounded-lg border border-stone-200 bg-white pl-8 pr-8 text-[11px] font-semibold text-stone-600 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition hover:border-stone-300 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
        aria-label="Ordenar resultados"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-stone-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
