"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORIES, PROVINCES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type MarketplaceFilterValues = {
  category?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  minStock?: string;
  sort?: string;
};

export function MarketplaceFilters({
  initial,
  total,
  categoryCounts,
}: {
  initial: MarketplaceFilterValues;
  total: number;
  categoryCounts: Record<string, number>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [category, setCategory] = useState(initial.category ?? "");
  const [location, setLocation] = useState(initial.location ?? "");
  const [minPrice, setMinPrice] = useState(initial.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice ?? "");
  const [minStock, setMinStock] = useState(initial.minStock ?? "");

  const activeCount = [
    category,
    location,
    minPrice,
    maxPrice,
    minStock,
  ].filter(Boolean).length;

  function reset() {
    setCategory("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setMinStock("");
    startTransition(() => {
      const params = new URLSearchParams();
      if (initial.sort) params.set("sort", initial.sort);
      router.push(params.toString() ? `/marketplace?${params}` : "/marketplace", {
        scroll: false,
      });
    });
    setOpen(false);
  }

  function apply() {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (location) params.set("location", location);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (minStock) params.set("minStock", minStock);
    if (initial.sort) params.set("sort", initial.sort);

    startTransition(() => {
      router.push(
        params.toString() ? `/marketplace?${params}` : "/marketplace",
        { scroll: false },
      );
    });
    setOpen(false);
  }

  const form = (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
          <Tag className="h-3 w-3" /> Categoría
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={cn(
              "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors",
              !category
                ? "bg-sand/60 text-forest"
                : "text-stone-600 hover:bg-sand/35",
            )}
          >
            Todas las categorías
            <span className="text-[10px] tabular-nums text-stone-400">
              {Object.values(categoryCounts).reduce((a, b) => a + b, 0)}
            </span>
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors",
                category === item
                  ? "bg-sand/60 text-forest"
                  : "text-stone-600 hover:bg-sand/35",
              )}
            >
              <CategoryIcon
                category={item}
                className={cn(
                  "h-3.5 w-3.5",
                  category === item ? "text-forest" : "text-stone-400",
                )}
              />
              <span className="flex-1">{item}</span>
              <span className="text-[10px] tabular-nums text-stone-400">
                {categoryCounts[item] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-stone-100 pt-4">
        <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
          <MapPin className="h-3 w-3" /> Ubicación
        </p>
        <div className="relative">
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="h-10 w-full appearance-none rounded-md border border-stone-200 bg-white px-3 pr-8 text-xs text-stone-700 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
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
      </div>

      <div className="border-t border-stone-100 pt-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
          Precio por unidad (RD$)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="decimal"
            min={0}
            placeholder="Mín."
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            className="h-10 w-full rounded-md border border-stone-200 bg-white px-3 text-xs tabular-nums text-stone-700 placeholder:text-stone-400 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
          />
          <input
            type="number"
            inputMode="decimal"
            min={0}
            placeholder="Máx."
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="h-10 w-full rounded-md border border-stone-200 bg-white px-3 text-xs tabular-nums text-stone-700 placeholder:text-stone-400 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
          />
        </div>
      </div>

      <div className="border-t border-stone-100 pt-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
          Stock mínimo
        </p>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Ej. 50 unidades"
          value={minStock}
          onChange={(event) => setMinStock(event.target.value)}
          className="h-10 w-full rounded-md border border-stone-200 bg-white px-3 text-xs tabular-nums text-stone-700 placeholder:text-stone-400 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
        />
      </div>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <Button
          type="button"
          className="w-full"
          onClick={apply}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
          {isPending ? "Aplicando…" : "Aplicar filtros"}
        </Button>
        <button
          type="button"
          onClick={reset}
          className="flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-[11px] font-medium text-stone-500 transition-colors hover:bg-sand/40 hover:text-forest"
        >
          <RotateCcw className="h-3 w-3" />
          Limpiar filtros
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-between bg-white"
          onClick={() => setOpen(true)}
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-emerald-700" />
            Filtros avanzados
          </span>
          <span className="rounded bg-sand/70 px-2 py-0.5 text-[10px] font-semibold text-forest">
            {activeCount > 0 ? `${activeCount} activos` : `${total} lotes`}
          </span>
        </Button>
      </div>

      <aside className="hidden lg:block">
        <div className="surface-card sticky top-24 rounded-lg bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-forest">
              <SlidersHorizontal className="h-4 w-4 text-emerald-700" />
              Filtros
            </h2>
            {activeCount > 0 && (
              <span className="rounded bg-sand/70 px-2 py-0.5 text-[10px] font-semibold text-forest">
                {activeCount} activos
              </span>
            )}
          </div>
          {form}
        </div>
      </aside>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88dvh] max-w-md">
          <DialogTitle>Filtrar lotes B2B</DialogTitle>
          <DialogDescription>
            Ajusta categoría, ubicación, precio y stock disponible.
          </DialogDescription>
          <div className="mt-5">{form}</div>
        </DialogContent>
      </Dialog>
    </>
  );
}
