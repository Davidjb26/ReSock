import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Gift,
  HeartHandshake,
  Leaf,
  MapPin,
  QrCode,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import {
  getCategoryCounts,
  getFeaturedDonations,
  getFeaturedListings,
  getGlobalImpact,
} from "@/lib/data";
import { CATEGORIES, CATEGORY_DESCRIPTIONS } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/avatar";
import { CategoryIcon } from "@/components/category-icon";
import { ImpactStats } from "@/components/impact-stats";
import { ListingCard } from "@/components/listing-card";
import { SectionHeading } from "@/components/section-heading";
import { DemoAccess } from "@/components/demo-access";
import type { Viewer } from "@/lib/types";

export const metadata = {
  title: "ReStock · Excedentes con propósito",
  description:
    "Vende excedentes de inventario B2B o dona artículos gratuitos a la comunidad. Transforma stock parado en oportunidades y evita el desperdicio.",
};

export default async function HomePage() {
  const user = await getCurrentUser();
  const [impact, categoryCounts, featured, donations] = await Promise.all([
    getGlobalImpact(),
    getCategoryCounts(),
    getFeaturedListings(3),
    getFeaturedDonations(3, user.location),
  ]);

  const viewer: Viewer = {
    id: user.id,
    name: user.name,
    role: user.role,
    companyName: user.companyName,
    location: user.location,
  };

  const heroAvatars = [
    ...new Map(featured.map((l) => [l.seller.id, l.seller])).values(),
  ].slice(0, 3);

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="border-b border-stone-200/70">
        <div className="container-page grid gap-12 pb-14 pt-12 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-16 lg:pb-20 lg:pt-16">
          <div className="animate-fade-up">
            <p className="eyebrow flex items-center gap-2.5 text-forest-soft">
              <span aria-hidden="true" className="h-px w-7 bg-forest/35" />
              Marketplace circular · República Dominicana
            </p>

            <h1 className="mt-5 font-serif text-[42px] font-medium leading-[1.02] tracking-[-0.03em] text-forest sm:text-[56px] xl:text-[64px]">
              Una segunda vida
              <br />
              para lo que{" "}
              <span className="italic text-amber-700">sobra.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-stone-600 sm:text-[17px]">
              Empresas convierten stock parado en liquidez o impacto social.
              Personas reservan artículos gratuitos y les dan una segunda vida.
              Todo con trazabilidad y trato local.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="xl" className="group">
                <Link href="/marketplace">
                  Explorar marketplace
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link href="/donaciones">
                  <Gift className="h-4 w-4 text-amber-700" />
                  Ver donaciones gratis
                </Link>
              </Button>
            </div>

            <p className="mt-4 text-[12px] text-stone-500">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" className="font-semibold text-forest underline-offset-4 hover:underline">
                Inicia sesión
              </Link>{" "}
              ·{" "}
              <Link href="/registro" className="font-semibold text-forest underline-offset-4 hover:underline">
                Crear cuenta gratis
              </Link>
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-[11.5px] text-stone-500">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {heroAvatars.map((seller) => (
                    <Avatar
                      key={seller.id}
                      src={seller.avatar}
                      name={seller.companyName ?? seller.name}
                      className="h-7 w-7 ring-2 ring-alabaster"
                    />
                  ))}
                </div>
                <span>
                  <strong className="font-semibold text-forest">
                    {impact.companiesCount} empresas
                  </strong>{" "}
                  verificadas
                </span>
              </div>
              <span className="hidden h-4 w-px bg-stone-300 sm:block" />
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Pagos y retiros protegidos
              </span>
            </div>
          </div>

          {/* Composición editorial */}
          <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <figure className="relative col-span-8 aspect-[4/5] overflow-hidden rounded-md bg-stone-100">
                <Image
                  src="https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1000&q=80"
                  alt="Almacén con excedentes de inventario organizados"
                  fill
                  priority
                  sizes="(max-width: 1024px) 55vw, 340px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-forest-deep/10 to-transparent" />
                <figcaption className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/65">
                    Lote #A-204 · Distrito Nacional
                  </p>
                  <p className="mt-1.5 font-serif text-[21px] font-medium leading-tight">
                    Alimentos recuperados
                  </p>
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between text-[10px] text-white/70">
                      <span>Stock disponible</span>
                      <span className="tabular-nums">216 / 320 uds.</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-white/20">
                      <div className="h-full w-[68%] rounded-full bg-sage" />
                    </div>
                  </div>
                </figcaption>
              </figure>

              <div className="col-span-4 flex flex-col gap-3 pt-12 sm:pt-16">
                <figure className="overflow-hidden rounded-md border border-stone-200/70 bg-white p-1.5">
                  <div className="relative aspect-square overflow-hidden rounded-sm bg-stone-100">
                    <Image
                      src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80"
                      alt="Pan artesanal donado"
                      fill
                      sizes="150px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="px-1 pb-1 pt-2">
                    <p className="text-[11px] font-semibold leading-tight text-forest">
                      Pan artesanal
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[9px] text-stone-500">
                      <MapPin className="h-2.5 w-2.5" /> Distrito Nacional
                    </p>
                  </figcaption>
                </figure>

                <div className="rounded-md bg-forest p-4 text-white">
                  <p className="text-[9px] font-medium uppercase tracking-[0.14em] text-white/60">
                    Recuperado este mes
                  </p>
                  <p className="mt-1.5 font-serif text-[26px] font-medium tracking-tight tabular-nums">
                    {formatCurrency(impact.moneyRecovered, { compact: true })}
                  </p>
                  <p className="mt-1 text-[10px] leading-snug text-white/55">
                    por empresas de la red
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 left-1 flex items-center gap-2.5 rounded-md border border-stone-200/80 bg-alabaster px-3.5 py-2.5 shadow-sm sm:left-5">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-sand/70 text-forest">
                <HeartHandshake className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-forest">
                  {formatNumber(impact.donationsDelivered)} donaciones entregadas
                </p>
                <p className="text-[9.5px] text-stone-500">
                  en la comunidad ReStock
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container-page pb-14 lg:pb-20">
          <ImpactStats impact={impact} />
        </div>
      </section>

      {/* B2B */}
      <section className="container-page pt-10 sm:pt-14">
        <SectionHeading
          eyebrow="Marketplace B2B"
          title={
            <>
              Lotes verificados,{" "}
              <span className="italic text-amber-700">listos para mover</span>
            </>
          }
          description="Excedentes reales de empresas reales. Precios de liquidación, pedidos mínimos claros y recogida coordinada."
          actionHref="/marketplace"
          actionLabel="Ver todos los lotes"
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((listing, index) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              viewer={viewer}
              priority={index === 0}
            />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/70 pt-4 text-xs text-stone-500">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            Empresas con RNC verificado y trazabilidad de lote.
          </p>
          <Link
            href="/publicar"
            className="inline-flex items-center gap-1 font-semibold text-forest underline-offset-4 hover:underline"
          >
            Tengo un excedente que publicar
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* DONACIONES */}
      <section className="mt-20 border-y border-stone-200/70 bg-sand/40 py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow flex items-center gap-2.5 text-forest-soft">
                <span aria-hidden="true" className="h-px w-7 bg-forest/35" />
                Donaciones
              </p>
              <h2 className="mt-3 font-serif text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-forest sm:text-[38px]">
                Lo que sobra puede{" "}
                <span className="italic text-amber-700">sobrar para alguien.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                Artículos gratuitos que las empresas no pueden vender pero que
                siguen teniendo una segunda vida. Muchas donaciones de alimentos
                se dirigen a fundaciones, residencias y comedores sociales.
              </p>
            </div>
            <Link
              href="/donaciones"
              className="group inline-flex shrink-0 items-center gap-1.5 border-b border-forest/30 pb-0.5 text-xs font-semibold text-forest transition-colors hover:border-forest"
            >
              Ver todas las donaciones
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {donations.map((listing) => (
              <ListingCard key={listing.id} listing={listing} viewer={viewer} />
            ))}
          </div>

          <div className="mt-8 grid gap-5 border-t border-forest/10 pt-6 text-[11.5px] text-stone-600 sm:grid-cols-3">
            {[
              {
                icon: Gift,
                title: "100 % gratis",
                text: "Sin pagos, comisiones ni letra pequeña.",
              },
              {
                icon: QrCode,
                title: "Ticket con QR",
                text: "Recibe tu código único al reservar.",
              },
              {
                icon: ShieldCheck,
                title: "Límite justo",
                text: "Máximo por persona para evitar acaparamiento.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-forest-soft" />
                <p>
                  <span className="font-semibold text-forest">{item.title}.</span>{" "}
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="container-page mt-20">
        <SectionHeading
          eyebrow="Explora por categoría"
          title="Todo tipo de excedentes, una misma oportunidad"
          description="Desde palés de alimentación hasta mobiliario de oficina. Encuentra el lote que encaja con tu negocio."
        />
        <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-stone-200/80 bg-stone-200/80 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/marketplace?category=${encodeURIComponent(category)}`}
              className="group flex flex-col bg-alabaster p-5 transition-colors hover:bg-white"
            >
              <div className="flex items-start justify-between">
                <span className="text-forest-soft">
                  <CategoryIcon category={category} />
                </span>
                <ArrowUpRight className="h-4 w-4 text-stone-300 transition-colors group-hover:text-forest" />
              </div>
              <p className="mt-8 font-serif text-[17px] font-medium text-forest">
                {category}
              </p>
              <p className="mt-1 text-[10.5px] leading-snug text-stone-500">
                {CATEGORY_DESCRIPTIONS[category]}
              </p>
              <p className="mt-3 text-[10.5px] font-semibold text-amber-700">
                {categoryCounts[category] ?? 0} lotes activos
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* TESTIMONIO */}
      <section className="container-page mt-20">
        <div className="grid gap-8 border-y border-stone-200/80 py-10 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow text-forest-soft">Historias ReStock</p>
            <blockquote className="mt-4 font-serif text-[24px] font-medium leading-[1.4] tracking-[-0.01em] text-forest sm:text-[30px]">
              “Publicamos el excedente de campaña un martes y el jueves ya
              teníamos tres pedidos. Lo que iba a ser una pérdida se convirtió
              en{" "}
              <span className="italic text-amber-700">RD$4,200 recuperados</span>{" "}
              y 600 raciones donadas.”
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <Avatar
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&w=200&q=80"
                name="Marta Ruiz"
                className="h-10 w-10"
              />
              <div>
                <p className="text-xs font-semibold text-forest">Marta Ruiz</p>
                <p className="text-[11px] text-stone-500">
                  Directora de operaciones · Alimenta Dominicana SRL
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {[
              { value: "RD$4,200", label: "recuperados en stock parado" },
              { value: "600", label: "raciones donadas" },
              { value: "48 h", label: "para colocar el excedente" },
              { value: "1,8 t", label: "de residuo evitado" },
            ].map((metric) => (
              <div key={metric.label} className="border-l border-stone-200 pl-4">
                <p className="font-serif text-[24px] font-medium tracking-tight text-forest">
                  {metric.value}
                </p>
                <p className="mt-1 text-[10.5px] leading-snug text-stone-500">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como-funciona" className="container-page mt-20 scroll-mt-24">
        <SectionHeading
          eyebrow="Cómo funciona"
          title="Dos caminos, un mismo impacto"
          description="ReStock simplifica la economía circular: sin intermediarios innecesarios, con reglas claras y trazabilidad en cada paso."
        />
        <div className="mt-9 grid gap-5 lg:grid-cols-2">
          <div id="para-empresas" className="rounded-xl bg-forest p-7 text-white sm:p-9">
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-200/70">
              <Building2 className="h-3.5 w-3.5" /> Para empresas
            </p>
            <h3 className="mt-3 font-serif text-[26px] font-medium leading-tight tracking-[-0.02em] sm:text-[30px]">
              Convierte stock parado en liquidez o en impacto social
            </h3>
            <div className="mt-8 space-y-5">
              {[
                {
                  icon: Store,
                  title: "Publica en 2 minutos",
                  text: "Elige vender B2B o donar. Tú defines precio, mínimo y horario.",
                },
                {
                  icon: ShoppingBag,
                  title: "Recibe pedidos verificados",
                  text: "Empresas con RNC validado compran; personas reservan donaciones.",
                },
                {
                  icon: Recycle,
                  title: "Mide y comunica tu impacto",
                  text: "Kg evitados, dinero recuperado y donaciones entregadas.",
                },
              ].map((step, index) => (
                <div key={step.title} className="flex gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/15 text-emerald-200">
                    <step.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold">
                      <span className="mr-1.5 font-serif text-[11px] text-white/45">
                        0{index + 1}
                      </span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/55">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild size="lg" className="mt-8 bg-alabaster text-forest hover:bg-white">
              <Link href="/publicar">
                Publicar mi primer excedente
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div
            id="para-personas"
            className="rounded-xl border border-stone-200/80 bg-white p-7 sm:p-9"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-forest-soft">
              <HeartHandshake className="h-3.5 w-3.5" /> Para personas
            </p>
            <h3 className="mt-3 font-serif text-[26px] font-medium leading-tight tracking-[-0.02em] text-forest sm:text-[30px]">
              Reserva gratis lo que otros no pueden vender
            </h3>
            <div className="mt-8 space-y-5">
              {[
                {
                  icon: MapPin,
                  title: "Descubre cerca de ti",
                  text: "Filtra por provincia y categoría. Los lotes cercanos aparecen primero.",
                },
                {
                  icon: QrCode,
                  title: "Reserva y recibe tu ticket",
                  text: "Un código QR único por reserva, con dirección y horario.",
                },
                {
                  icon: Gift,
                  title: "Recoge y comparte",
                  text: "Presenta tu ticket en el punto de recogida. Sin coste alguno.",
                },
              ].map((step, index) => (
                <div key={step.title} className="flex gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sand/60 text-forest">
                    <step.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-forest">
                      <span className="mr-1.5 font-serif text-[11px] text-stone-400">
                        0{index + 1}
                      </span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-stone-500">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild size="lg" className="mt-8">
              <Link href="/donaciones">
                Explorar donaciones
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <DemoAccess />

      {/* CTA FINAL */}
      <section className="container-page mt-20">
        <div className="overflow-hidden rounded-xl bg-forest px-6 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-14">
          <div className="max-w-2xl">
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-200/70">
              <Leaf className="h-3 w-3" /> Cierra el círculo
            </p>
            <h2 className="mt-3 font-serif text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-white sm:text-[40px]">
              Tu excedente puede ser la próxima oportunidad de otra empresa.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
              Crea tu cuenta de empresa para vender y donar excedentes, o tu
              cuenta individual para reservar donaciones gratuitas. Todo el
              circuito, conectado.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Button asChild size="xl" className="bg-alabaster text-forest hover:bg-white">
              <Link href="/registro">
                Crear cuenta gratis <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="soft"
              size="xl"
              className="border-white/20 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/login">Iniciar sesión</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
