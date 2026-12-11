"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Navigation, RotateCcw, Tag } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { SortSelect } from "@/components/sort-select";
import { CATEGORIES, DONATION_SORTS, PROVINCES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function DonationFilters({
  initial,
  viewerCity,
}: {
  initial: {
    category?: string;
    location?: string;
    sort?: string;
  };
  viewerCity: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const sort = initial.sort ?? "nearby";

  function navigate(next: {
    category?: string;
    location?: string;
    sort?: string;
  }) {
    const params = new URLSearchParams();
    if (next.category) params.set("category", next.category);
    if (next.location) params.set("location", next.location);
    if (next.sort && next.sort !== "nearby") params.set("sort", next.sort);
    startTransition(() => {
      router.push(
        params.toString() ? `/donaciones?${params}` : "/donaciones",
        { scroll: false },
      );
    });
  }

  const hasFilters = Boolean(initial.category || initial.location);

  return (
    <div className="rounded-lg border border-stone-200/80 bg-white p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden shrink-0 items-center gap-1 pl-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 sm:flex">
            <Tag className="h-3 w-3" /> Categoría
          </span>
          <div className="scrollbar-hide flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() =>
                navigate({
                  category: "",
                  location: initial.location,
                  sort,
                })
              }
              className={cn(
                "shrink-0 rounded-md border px-3 py-1.5 text-[11px] font-medium transition-colors",
                !initial.category
                  ? "border-forest bg-forest text-white"
                  : "border-stone-200 bg-white text-stone-500 hover:border-forest/40 hover:text-forest",
              )}
            >
              Todas
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  navigate({
                    category:
                      initial.category === category ? "" : category,
                    location: initial.location,
                    sort,
                  })
                }
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-medium transition-colors",
                  initial.category === category
                    ? "border-forest bg-forest text-white"
                    : "border-stone-200 bg-white text-stone-500 hover:border-forest/40 hover:text-forest",
                )}
              >
                <CategoryIcon
                  category={category}
                  className={cn(
                    "h-3 w-3",
                    initial.category === category
                      ? "text-white/70"
                      : "text-stone-400",
                  )}
                />
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPending && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
          )}
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <select
              value={initial.location ?? ""}
              onChange={(event) =>
                navigate({
                  category: initial.category,
                  location: event.target.value,
                  sort,
                })
              }
              className="h-9 appearance-none rounded-md border border-stone-200 bg-white pl-8 pr-8 text-[11px] font-medium text-stone-600 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
              aria-label="Filtrar por provincia"
            >
              <option value="">Todas las provincias</option>
              {PROVINCES.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <SortSelect
            options={DONATION_SORTS}
            value={sort}
            basePath="/donaciones"
            params={{
              category: initial.category,
              location: initial.location,
            }}
          />
          {hasFilters && (
            <button
              type="button"
              onClick={() => navigate({ sort })}
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium text-stone-500 transition-colors hover:bg-sand/40 hover:text-forest"
            >
              <RotateCcw className="h-3 w-3" /> Limpiar
            </button>
          )}
        </div>
      </div>
      {!initial.location && sort === "nearby" && (
        <p className="mt-2 flex items-center gap-1.5 px-1 text-[10px] text-stone-400">
          <Navigation className="h-3 w-3 text-forest-soft" />
          Mostrando primero las donaciones cerca de {viewerCity}
        </p>
      )}
    </div>
  );
}
