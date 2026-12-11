import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, SearchX } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getCategoryCounts, getMarketplaceListings } from "@/lib/data";
import { MARKETPLACE_SORTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listing-card";
import { MarketplaceFilters } from "@/components/marketplace-filters";
import { SortSelect } from "@/components/sort-select";
import type { Viewer } from "@/lib/types";

export const metadata: Metadata = {
  title: "Marketplace B2B · Lotes y excedentes verificados",
  description:
    "Explora lotes B2B de alimentación, textil, construcción, electrónica y mobiliario. Precios de liquidación y empresas verificadas.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function toNumber(value: string | undefined) {
  if (!value) return undefined;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : undefined;
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();

  const category = readString(params.category);
  const location = readString(params.location);
  const minPrice = readString(params.minPrice);
  const maxPrice = readString(params.maxPrice);
  const minStock = readString(params.minStock);
  const sort = readString(params.sort) ?? "recent";

  const [market, categoryCounts] = await Promise.all([
    getMarketplaceListings(
      {
        category,
        location,
        minPrice: toNumber(minPrice),
        maxPrice: toNumber(maxPrice),
        minStock: toNumber(minStock),
        sort,
      },
      user.location,
    ),
    getCategoryCounts(),
  ]);

  const viewer: Viewer = {
    id: user.id,
    name: user.name,
    role: user.role,
    companyName: user.companyName,
    location: user.location,
  };

  const activeFilters = [category, location, minPrice, maxPrice, minStock].filter(
    Boolean,
  ).length;

  return (
    <div>
      <section className="border-b border-stone-200/70 bg-alabaster">
        <div className="container-page py-10 sm:py-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <nav className="flex items-center gap-2 text-[11px] text-stone-400">
                <Link href="/" className="transition-colors hover:text-forest">
                  Inicio
                </Link>
                <span>/</span>
                <span className="font-medium text-stone-500">Marketplace B2B</span>
              </nav>
              <h1 className="mt-5 font-serif text-[40px] font-medium leading-[1.04] tracking-[-0.03em] text-forest sm:text-[52px]">
                Excedentes B2B listos
                <br className="hidden sm:block" /> para tu negocio.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                Lotes con descuento real, pedidos mínimos transparentes y
                recogida coordinada con cada empresa. Compra mejor, desperdicia
                menos.
              </p>
            </div>

            <div className="grid grid-cols-3 divide-x divide-stone-200 border-y border-stone-200/80">
              {[
                { value: market.total, label: "lotes activos" },
                { value: 6, label: "empresas" },
                { value: "100%", label: "circular" },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-4 first:pl-0 last:pr-0">
                  <p className="font-serif text-[26px] font-medium tabular-nums leading-none text-forest">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[0.12em] text-stone-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-9 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[272px_1fr] lg:gap-10">
          <MarketplaceFilters
            key={`${category ?? ""}-${location ?? ""}-${minPrice ?? ""}-${maxPrice ?? ""}-${minStock ?? ""}`}
            initial={{ category, location, minPrice, maxPrice, minStock, sort }}
            total={market.total}
            categoryCounts={categoryCounts}
          />

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/70 pb-4">
              <div>
                <p className="text-sm font-semibold text-forest">
                  {market.total}{" "}
                  {market.total === 1 ? "lote encontrado" : "lotes encontrados"}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {activeFilters > 0
                    ? `${activeFilters} filtro${activeFilters === 1 ? "" : "s"} aplicado${activeFilters === 1 ? "" : "s"}`
                    : "Stock actualizado en tiempo real"}
                </p>
              </div>
              <SortSelect
                options={MARKETPLACE_SORTS}
                value={sort}
                basePath="/marketplace"
                params={{
                  category,
                  location,
                  minPrice,
                  maxPrice,
                  minStock,
                }}
              />
            </div>

            {market.listings.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {market.listings.map((listing, index) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    viewer={viewer}
                    priority={index < 2}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white/60 px-6 py-20 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-md bg-sand/60 text-stone-500">
                  <SearchX className="h-5 w-5" />
                </span>
                <h2 className="mt-5 font-serif text-[22px] font-medium text-forest">
                  No hay lotes con estos filtros
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
                  Prueba a ampliar el rango de precio, cambiar de provincia o
                  explorar todas las categorías.
                </p>
                <Button asChild variant="outline" className="mt-5">
                  <Link href="/marketplace">Limpiar filtros</Link>
                </Button>
              </div>
            )}

            <div className="mt-8 grid gap-3 border-t border-stone-200/70 pt-5 text-[11px] text-stone-600 sm:grid-cols-3">
              {[
                "Pedido mínimo visible antes de comprar",
                "Stock reservado de forma transaccional",
                "Ticket y trazabilidad en cada retiro",
              ].map((text) => (
                <p key={text} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  {text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
