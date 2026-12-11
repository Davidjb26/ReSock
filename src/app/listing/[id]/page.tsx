import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Gift,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageOpen,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getListingById, getRelatedListings } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/avatar";
import { CategoryIcon, VerifiedMark } from "@/components/category-icon";
import { TrustedBadge } from "@/components/trusted-badge";
import { ListingCard } from "@/components/listing-card";
import { ListingDetailActions } from "@/components/listing-detail-actions";
import { SectionHeading } from "@/components/section-heading";
import type { Viewer } from "@/lib/types";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingById(id);

  if (!listing) return { title: "Publicación no encontrada" };

  return {
    title: listing.title,
    description: listing.description.slice(0, 155),
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  const listing = await getListingById(id, user.location);

  if (!listing) notFound();

  const related = await getRelatedListings(
    listing.id,
    listing.category,
    listing.type,
    3,
  );

  const viewer: Viewer = {
    id: user.id,
    name: user.name,
    role: user.role,
    companyName: user.companyName,
    location: user.location,
  };

  const isDonation = listing.type === "DONATION";
  const estimatedKg = listing.quantity * listing.weightKg;
  const estimatedCo2 = estimatedKg * 2.5;

  return (
    <div className="container-page py-8 sm:py-10">
      <nav className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400">
        <Link href="/" className="transition hover:text-emerald-700">
          Inicio
        </Link>
        <span>/</span>
        <Link
          href={isDonation ? "/donaciones" : "/marketplace"}
          className="transition hover:text-emerald-700"
        >
          {isDonation ? "Donaciones" : "Marketplace B2B"}
        </Link>
        <span>/</span>
        <span className="max-w-[240px] truncate font-medium text-stone-500">
          {listing.title}
        </span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] border border-stone-200/70 bg-stone-100 shadow-[0_20px_50px_-35px_rgba(6,78,59,0.4)]">
            <Image
              src={listing.imageUrl}
              alt={listing.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <Badge variant={isDonation ? "donation" : "b2b"}>
                {isDonation ? (
                  <>
                    <Gift className="h-3 w-3" /> Donación gratuita
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3 w-3" /> Lote B2B
                  </>
                )}
              </Badge>
              {listing.isNearby && (
                <Badge variant="default" className="bg-white/90 backdrop-blur">
                  <MapPin className="h-3 w-3" /> Cerca de ti
                </Badge>
              )}
              {listing.isExpiringSoon && (
                <Badge variant="amber">
                  <Clock3 className="h-3 w-3" /> Expira pronto
                </Badge>
              )}
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl bg-emerald-950/35 px-3.5 py-2.5 text-white backdrop-blur-sm">
              <span className="flex items-center gap-1.5 text-[11px] font-medium">
                <MapPin className="h-3.5 w-3.5" /> {listing.location}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-white/75">
                <CalendarDays className="h-3.5 w-3.5" /> Publicado{" "}
                {listing.createdLabel.toLowerCase()}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-stone-200/80 bg-white p-6">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-400">
              <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
              {listing.category}
            </div>
            <h2 className="mt-3 text-lg font-semibold text-forest">
              Descripción del lote
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600">
              {listing.description}
            </p>

            {isDonation && listing.beneficiary && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-emerald-700 shadow-sm">
                  <HeartHandshake className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-800/60">
                    Donación dirigida a una entidad social
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-900">
                    {listing.beneficiary}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-stone-100 pt-5 sm:grid-cols-4">
              {[
                {
                  label: "Disponible",
                  value: `${listing.quantity} ${listing.unit}`,
                  icon: PackageOpen,
                },
                {
                  label: isDonation ? "Límite" : "Pedido mínimo",
                  value: isDonation
                    ? `${listing.maxPerPerson ?? 2} ${listing.unit}`
                    : `${listing.minOrder} ${listing.unit}`,
                  icon: Users,
                },
                {
                  label: "Peso por unidad",
                  value: `${formatNumber(listing.weightKg, listing.weightKg < 1 ? 2 : 1)} kg`,
                  icon: Leaf,
                },
                {
                  label: "Caducidad",
                  value: listing.expiresLabel ?? "Sin caducidad",
                  icon: Clock3,
                },
              ].map((detail) => (
                <div
                  key={detail.label}
                  className="rounded-xl border border-stone-200/70 bg-stone-50/60 p-3"
                >
                  <detail.icon className="h-3.5 w-3.5 text-emerald-600" />
                  <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                    {detail.label}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-forest">
                    {detail.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Store className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold text-forest">
                  Punto de recogida
                </h3>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-stone-600">
                {listing.pickupAddress}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-stone-500">
                <Clock3 className="h-3.5 w-3.5 text-stone-400" />
                {listing.pickupWindow}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-stone-500">
                <Truck className="h-3.5 w-3.5 text-stone-400" />
                Recogida presencial con ticket QR
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-200/40 blur-2xl"
              />
              <div className="relative flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-emerald-700 shadow-sm">
                  <Recycle className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold text-forest">
                  Impacto si se rescata
                </h3>
              </div>
              <p className="relative mt-3 text-xs leading-relaxed text-stone-600">
                Rescatar este lote completo evita que el excedente acabe en
                vertedero.
              </p>
              <div className="relative mt-3 flex gap-4">
                <div>
                  <p className="text-lg font-extrabold tabular-nums text-forest">
                    {formatNumber(estimatedKg, 0)} kg
                  </p>
                  <p className="text-[9px] uppercase tracking-wide text-stone-400">
                    residuo evitado
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold tabular-nums text-forest">
                    {formatNumber(estimatedCo2, 0)} kg
                  </p>
                  <p className="text-[9px] uppercase tracking-wide text-stone-400">
                    CO₂ evitado
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="lg:sticky lg:top-24">
            <div className="rounded-[26px] border border-stone-200/80 bg-white p-6 shadow-[0_20px_50px_-38px_rgba(6,78,59,0.5)] sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={isDonation ? "donation" : "outline"}>
                  {isDonation ? "Donación comunitaria" : "Excedente verificado"}
                </Badge>
                <p className="text-[10px] text-stone-400">
                  Ref. {listing.id.slice(-6).toUpperCase()}
                </p>
              </div>

              <h1 className="mt-3 text-[28px] font-bold leading-[1.12] tracking-[-0.035em] text-forest">
                {listing.title}
              </h1>

              <div className="mt-4 flex items-center gap-2.5">
                <Avatar
                  src={listing.seller.avatar}
                  name={listing.seller.companyName ?? listing.seller.name}
                  className="h-9 w-9"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-semibold text-forest">
                      {listing.seller.companyName ?? listing.seller.name}
                    </p>
                    <VerifiedMark />
                  </div>
                  <p className="text-[10.5px] text-stone-400">
                    {listing.seller.name} · {listing.seller.location}
                  </p>
                </div>
                {listing.seller.taxId && <TrustedBadge className="ml-auto" />}
              </div>

              <div className="mt-6 flex items-end justify-between gap-3 border-t border-stone-100 pt-5">
                <div>
                  {isDonation ? (
                    <>
                      <p className="text-[38px] font-extrabold leading-none tracking-tight text-emerald-600">
                        Gratis
                      </p>
                      <p className="mt-1 text-[11px] text-stone-400">
                        Sin coste ni comisiones
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[36px] font-extrabold leading-none tracking-tight tabular-nums text-forest">
                          {formatCurrency(listing.price, { decimals: 2 })}
                        </span>
                        <span className="text-xs text-stone-400">
                          / {listing.unit}
                        </span>
                      </div>
                      {listing.originalPrice && (
                        <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                          <span className="text-stone-400 line-through">
                            {formatCurrency(listing.originalPrice, {
                              decimals: 2,
                            })}
                          </span>
                          {listing.savingsPercent !== null && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">
                              -{listing.savingsPercent}%
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    {isDonation ? "Límite" : "Mínimo"}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-forest">
                    {isDonation
                      ? `${listing.maxPerPerson ?? 2} ${listing.unit}`
                      : `${listing.minOrder} ${listing.unit}`}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[10px] text-stone-400">
                  <span>Stock disponible</span>
                  <span className="tabular-nums">
                    {listing.quantity} de {listing.initialQuantity}{" "}
                    {listing.unit}
                  </span>
                </div>
                <Progress
                  value={listing.stockPercent}
                  barClassName={
                    listing.stockPercent < 25 ? "bg-amber-500" : "bg-emerald-600"
                  }
                />
                <div className="mt-2 flex items-center justify-between text-[10.5px]">
                  <span className="flex items-center gap-1 text-stone-500">
                    <Clock3 className="h-3 w-3" />
                    {listing.expiresLabel}
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {listing.stockPercent}% disponible
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <ListingDetailActions listing={listing} viewer={viewer} />
              </div>

              <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-[10.5px] text-stone-500">
                {[
                  isDonation
                    ? "Ticket QR emitido al reservar"
                    : "Stock reservado de forma transaccional",
                  "Empresa con datos fiscales verificados",
                  "Recogida coordinada con la empresa",
                ].map((text) => (
                  <p key={text} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    {text}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white/70 px-5 py-3.5 text-[10.5px] text-stone-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Operación protegida por ReStock
              </span>
              <Link
                href="/donaciones"
                className="font-semibold text-emerald-800 hover:underline"
              >
                Ayuda
              </Link>
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                  <Building2 className="h-3 w-3" /> Sobre la empresa
                </p>
                <Link
                  href={`/marketplace?location=${encodeURIComponent(listing.seller.location)}`}
                  className="text-[10px] font-semibold text-emerald-700 hover:underline"
                >
                  Ver más lotes
                </Link>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-stone-600">
                {listing.seller.bio ??
                  "Empresa verificada comprometida con la economía circular."}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge variant="outline">
                  <MapPin className="h-3 w-3" /> {listing.seller.location}
                </Badge>
                {listing.seller.taxId && (
                  <Badge variant="outline">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />{" "}
                    {listing.seller.taxId}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            eyebrow={isDonation ? "Más donaciones" : "Más excedentes"}
            title={`Otros lotes de ${listing.category.toLowerCase()}`}
            actionHref={isDonation ? "/donaciones" : "/marketplace"}
            actionLabel="Ver todo el catálogo"
          />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard key={item.id} listing={item} viewer={viewer} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
        <Button asChild variant="ghost" size="sm">
          <Link href={isDonation ? "/donaciones" : "/marketplace"}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al catálogo
          </Link>
        </Button>
        <Link
          href={isDonation ? "/marketplace" : "/donaciones"}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 hover:underline"
        >
          {isDonation ? "Explorar lotes B2B" : "Explorar donaciones gratuitas"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
