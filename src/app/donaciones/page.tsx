import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Gift,
  HandHeart,
  MapPin,
  QrCode,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getDonationListings } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listing-card";
import { DonationFilters } from "@/components/donation-filters";
import type { Viewer } from "@/lib/types";

export const metadata: Metadata = {
  title: "Donaciones gratuitas cerca de ti",
  description:
    "Reserva gratis artículos donados por empresas: alimentación, textil, mobiliario y más. Recibe tu ticket QR y recoge cerca de ti.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export default async function DonationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const category = readString(params.category);
  const location = readString(params.location);
  const sort = readString(params.sort) ?? "nearby";

  const donations = await getDonationListings(
    { category, location, sort },
    user.location,
  );

  const viewer: Viewer = {
    id: user.id,
    name: user.name,
    role: user.role,
    companyName: user.companyName,
    location: user.location,
  };

  const totalUnits = donations.listings.reduce(
    (sum, listing) => sum + listing.quantity,
    0,
  );

  return (
    <div className="pb-2">
      <section className="border-b border-stone-200/70 bg-sand/40">
        <div className="container-page py-10 sm:py-14">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <nav className="flex items-center gap-2 text-[11px] text-stone-400">
                <Link href="/" className="transition-colors hover:text-forest">
                  Inicio
                </Link>
                <span>/</span>
                <span className="font-medium text-stone-500">Donaciones</span>
              </nav>
              <h1 className="mt-5 font-serif text-[40px] font-medium leading-[1.04] tracking-[-0.03em] text-forest sm:text-[52px]">
                Lo que sobra puede
                <br />
                <span className="italic text-amber-700">sobrar para alguien.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                Artículos gratuitos que las empresas no pueden vender pero que
                siguen teniendo una segunda vida. Reserva el tuyo, recibe un
                ticket con QR y recógelo en persona. Sin coste. Sin letra
                pequeña.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11.5px] text-stone-600">
                <span className="flex items-center gap-1.5">
                  <Gift className="h-3.5 w-3.5 text-amber-700" />
                  {donations.total} donaciones disponibles
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-forest-soft" />
                  {totalUnits} {totalUnits === 1 ? "unidad" : "unidades"} para reservar
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest-soft" />
                  100 % gratuito
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Button asChild size="lg">
                  <Link href="#donaciones">
                    Reservar ahora <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <p className="text-[11px] text-stone-500">
                  Máximo 2 unidades por persona y publicación
                </p>
              </div>
            </div>

            <div className="hidden w-[240px] border-l border-forest/15 pl-6 lg:block">
              <p className="eyebrow text-forest-soft">Retiro con ticket</p>
              <div className="mt-4 grid place-items-center rounded-md border border-dashed border-forest/25 bg-alabaster/70 py-6">
                <QrCode className="h-24 w-24 text-forest" strokeWidth={1} />
              </div>
              <p className="mt-3 text-center font-mono text-[11px] font-semibold tracking-[0.14em] text-forest">
                RS-DON-4X8P
              </p>
              <p className="mt-1 flex items-center justify-center gap-1 text-[10px] text-stone-500">
                <MapPin className="h-2.5 w-2.5" /> Distrito Nacional
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="donaciones" className="container-page scroll-mt-24 py-8 sm:py-10">
        {user.role === "COMPANY" && (
          <div className="mb-6 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-amber-100 text-amber-800">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-amber-950">
                  Estás navegando con una cuenta de empresa
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-900/70">
                  Las donaciones solo pueden reservarlas cuentas individuales.
                  Como empresa puedes donar stock a fundaciones, residencias y
                  comedores sociales desde «Publicar».
                </p>
              </div>
            </div>
            <Button
              asChild
              variant="amber"
              size="sm"
              className="shrink-0"
            >
              <Link href="/registro?tipo=individual">
                Crear cuenta individual
              </Link>
            </Button>
          </div>
        )}

        <DonationFilters
          key={`${category ?? ""}-${location ?? ""}-${sort}`}
          initial={{ category, location, sort }}
          viewerCity={user.location}
        />

        <div className="mt-6 flex items-center justify-between border-b border-stone-200/70 pb-4">
          <p className="text-sm font-semibold text-forest">
            {donations.total}{" "}
            {donations.total === 1
              ? "donación disponible"
              : "donaciones disponibles"}
          </p>
          <p className="flex items-center gap-1 text-[11px] text-stone-500">
            <HandHeart className="h-3.5 w-3.5 text-forest-soft" />
            Reparto justo, límite por persona
          </p>
        </div>

        {donations.listings.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {donations.listings.map((listing, index) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                viewer={viewer}
                priority={index < 3}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white/60 px-6 py-20 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-md bg-sand/60 text-stone-500">
              <Gift className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-serif text-[22px] font-medium text-forest">
              No hay donaciones con estos filtros
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
              Las donaciones vuelan. Prueba otra categoría o revisa más tarde:
              las empresas publican nuevos excedentes cada día.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link href="/donaciones">Ver todas las donaciones</Link>
            </Button>
          </div>
        )}

        <div className="mt-10 grid gap-6 border-t border-stone-200/70 pt-6 sm:grid-cols-3">
          {[
            {
              icon: Gift,
              step: "01",
              title: "Elige tu donación",
              text: "Filtra por cercanía y categoría. Cada publicación indica el máximo por persona.",
            },
            {
              icon: QrCode,
              step: "02",
              title: "Reserva y recibe tu QR",
              text: "Te damos un ticket único con código, dirección y franja horaria.",
            },
            {
              icon: Store,
              step: "03",
              title: "Recoge en persona",
              text: "Presenta el ticket en el punto de recogida de la empresa. Sin coste.",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sand/60 text-forest">
                <item.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="font-serif text-[11px] font-medium text-amber-700">
                  {item.step}
                </p>
                <p className="text-xs font-semibold text-forest">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
