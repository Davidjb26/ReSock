import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Gift,
  HeartHandshake,
  Inbox,
  Leaf,
  Lock,
  PackageOpen,
  Plus,
  Recycle,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  UserRound,
  Wallet,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getDashboardData } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/avatar";
import { DashboardListingCard } from "@/components/dashboard/listing-card";
import { DashboardTransactionCard } from "@/components/dashboard/transaction-card";
import { ImpactAnalytics } from "@/components/dashboard/impact-analytics";

export const metadata: Metadata = {
  title: "Mi panel · ReStock",
  description:
    "Gestiona tus publicaciones, pedidos B2B, solicitudes de donación e impacto circular.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: typeof Inbox;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-stone-100 text-stone-400">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-forest">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
        {description}
      </p>
      {actionHref && actionLabel && (
        <Button asChild variant="outline" className="mt-5">
          <Link href={actionHref}>
            {actionLabel} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      )}
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const data = await getDashboardData(user.id, user.role);

  const isCompany = user.role === "COMPANY";
  const { myListings, incoming, purchases, impact } = data;

  const incomingB2B = incoming.filter((tx) => tx.listing.type === "B2B_SALE");
  const incomingDonations = incoming.filter(
    (tx) => tx.listing.type === "DONATION",
  );
  const donationPurchases = purchases.filter(
    (tx) => tx.listing.type === "DONATION",
  );

  const pendingIncoming = incoming.filter((tx) => tx.status === "PENDING");
  const activeReservations = purchases.filter(
    (tx) => tx.status === "PENDING" || tx.status === "CONFIRMED",
  );

  const tabs = isCompany
    ? [
        {
          id: "publicaciones",
          label: "Publicaciones",
          count: myListings.length,
          icon: Store,
        },
        {
          id: "solicitudes",
          label: "Solicitudes",
          count: pendingIncoming.length,
          icon: Inbox,
        },
        {
          id: "compras",
          label: "Mis compras",
          count: purchases.length,
          icon: ShoppingBag,
        },
        { id: "impacto", label: "Analíticas", count: null, icon: TrendingUp },
      ]
    : [
        {
          id: "reservas",
          label: "Mis reservas",
          count: activeReservations.length,
          icon: Gift,
        },
        {
          id: "compras",
          label: "Compras B2B",
          count: null,
          icon: ShoppingBag,
        },
        { id: "impacto", label: "Mi impacto", count: null, icon: Leaf },
      ];

  const requestedTab = readString(params.tab);
  const validTab = tabs.some((tab) => tab.id === requestedTab);
  const activeTab = validTab ? (requestedTab as string) : tabs[0].id;

  const stats = isCompany
    ? [
        {
          label: "Publicaciones activas",
          value: formatNumber(impact.activeListings),
          detail: `${myListings.length} en total`,
          icon: Store,
          accent: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        },
        {
          label: "Solicitudes pendientes",
          value: formatNumber(pendingIncoming.length),
          detail: `${incomingDonations.length} de donación`,
          icon: Inbox,
          accent: "bg-amber-50 text-amber-700 ring-amber-100",
        },
        {
          label: "Ingresos recuperados",
          value: formatCurrency(impact.moneyRecovered, { decimals: 0 }),
          detail: "pedidos confirmados o retirados",
          icon: Wallet,
          accent: "bg-teal-50 text-teal-700 ring-teal-100",
        },
        {
          label: "Residuo evitado",
          value: `${formatNumber(impact.tonsSaved, 2)} t`,
          detail: `${formatNumber(impact.kgSaved, 0)} kg recuperados`,
          icon: Recycle,
          accent: "bg-sky-50 text-sky-700 ring-sky-100",
        },
      ]
    : [
        {
          label: "Reservas activas",
          value: formatNumber(activeReservations.length),
          detail: `${purchases.length} en total`,
          icon: Gift,
          accent: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        },
        {
          label: "Artículos recogidos",
          value: formatNumber(
            purchases.filter((tx) => tx.status === "PICKED_UP").length,
          ),
          detail: "mirando tu historial",
          icon: CheckCircle2,
          accent: "bg-teal-50 text-teal-700 ring-teal-100",
        },
        {
          label: "Residuo evitado",
          value: `${formatNumber(impact.kgSaved, 1)} kg`,
          detail: "gracias a tus reservas",
          icon: Recycle,
          accent: "bg-amber-50 text-amber-700 ring-amber-100",
        },
        {
          label: "CO₂ evitado",
          value: `${formatNumber(impact.co2Saved, 0)} kg`,
          detail: "emisiones que no llegan al aire",
          icon: Leaf,
          accent: "bg-sky-50 text-sky-700 ring-sky-100",
        },
      ];

  return (
    <div className="container-page py-9 sm:py-11">
      <nav className="flex items-center gap-2 text-[11px] text-stone-400">
        <Link href="/" className="transition hover:text-emerald-700">
          Inicio
        </Link>
        <span>/</span>
        <span className="font-medium text-stone-500">Mi panel</span>
      </nav>

      <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Avatar
              src={user.avatar}
              name={user.name}
              className="h-12 w-12 text-sm ring-2 ring-white"
            />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                {isCompany ? "Panel de empresa" : "Panel personal"}
              </p>
              <h1 className="mt-0.5 text-2xl font-extrabold tracking-[-0.035em] text-forest sm:text-[30px]">
                Hola, {user.name.split(" ")[0]}
              </h1>
            </div>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-500">
            {isCompany
              ? `Gestiona el excedente de ${user.companyName ?? user.name}, aprueba solicitudes y mide tu impacto circular.`
              : "Consulta tus reservas, descarga tus tickets QR y descubre el impacto real de cada artículo rescatado."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="outline">
            {isCompany ? (
              <>
                <Building2 className="h-3 w-3 text-emerald-600" /> Cuenta de
                empresa
              </>
            ) : (
              <>
                <UserRound className="h-3 w-3 text-emerald-600" /> Cuenta
                individual
              </>
            )}
          </Badge>
          {isCompany ? (
            <Button asChild size="lg">
              <Link href="/publicar">
                <Plus className="h-4 w-4" /> Publicar excedente
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href="/donaciones">
                <Gift className="h-4 w-4" /> Explorar donaciones
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="surface-card rounded-[18px] bg-white p-5"
          >
            <div className="flex items-start justify-between">
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ${stat.accent}`}
              >
                <stat.icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-stone-300" />
            </div>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-stone-400">
              {stat.label}
            </p>
            <p className="mt-1 text-[26px] font-extrabold leading-none tracking-tight tabular-nums text-forest">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[10.5px] text-stone-400">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-1.5 overflow-x-auto border-b border-stone-200/80 pb-px">
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={`/dashboard?tab=${tab.id}`}
              className={`group relative flex shrink-0 items-center gap-1.5 rounded-t-lg px-3.5 py-2.5 text-xs font-semibold transition ${
                active
                  ? "text-forest"
                  : "text-stone-500 hover:bg-stone-100/60 hover:text-forest"
              }`}
            >
              <tab.icon
                className={`h-3.5 w-3.5 ${active ? "text-emerald-600" : "text-stone-400"}`}
              />
              {tab.label}
              {tab.count !== null && tab.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums ${
                    active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {active && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-forest" />
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        {activeTab === "publicaciones" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-forest">
                {myListings.length}{" "}
                {myListings.length === 1 ? "publicación" : "publicaciones"}
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/publicar">
                  <Plus className="h-3.5 w-3.5" /> Nueva publicación
                </Link>
              </Button>
            </div>
            {myListings.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {myListings.map((listing) => (
                  <DashboardListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Store}
                title="Todavía no has publicado nada"
                description="Convierte tu excedente en liquidez o en impacto social. Publicar tarda menos de 2 minutos."
                actionHref="/publicar"
                actionLabel="Publicar mi primer excedente"
              />
            )}
          </div>
        )}

        {activeTab === "solicitudes" && (
          <div className="space-y-8">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-forest">
                    Pedidos B2B recibidos
                  </h2>
                  <p className="text-[10.5px] text-stone-400">
                    Confirma el pedido y marca la retirada al entregar el lote.
                  </p>
                </div>
                <span className="ml-auto rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold tabular-nums text-stone-500">
                  {incomingB2B.length}
                </span>
              </div>
              {incomingB2B.length > 0 ? (
                <div className="space-y-3">
                  {incomingB2B.map((tx) => (
                    <DashboardTransactionCard
                      key={tx.id}
                      transaction={tx}
                      perspective="seller"
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-stone-200 bg-white/60 px-4 py-8 text-center text-xs text-stone-400">
                  Aún no has recibido pedidos B2B. Comparte tus lotes para
                  aumentar la visibilidad.
                </p>
              )}
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-700">
                  <HeartHandshake className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-forest">
                    Solicitudes de donación
                  </h2>
                  <p className="text-[10.5px] text-stone-400">
                    Aprueba o rechaza las reservas gratuitas de la comunidad.
                  </p>
                </div>
                <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold tabular-nums text-amber-700">
                  {
                    incomingDonations.filter((tx) => tx.status === "PENDING")
                      .length
                  }{" "}
                  pendientes
                </span>
              </div>
              {incomingDonations.length > 0 ? (
                <div className="space-y-3">
                  {incomingDonations.map((tx) => (
                    <DashboardTransactionCard
                      key={tx.id}
                      transaction={tx}
                      perspective="seller"
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-amber-200 bg-amber-50/40 px-4 py-8 text-center text-xs text-amber-800/60">
                  No tienes solicitudes de donación. Publica una donación para
                  que la comunidad pueda reservarla.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "compras" && (
          <div>
            {isCompany ? (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-forest">
                    {purchases.length}{" "}
                    {purchases.length === 1 ? "compra" : "compras"} registradas
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/marketplace">
                      Explorar marketplace
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
                {purchases.length > 0 ? (
                  <div className="space-y-3">
                    {purchases.map((tx) => (
                      <DashboardTransactionCard
                        key={tx.id}
                        transaction={tx}
                        perspective="buyer"
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={ShoppingBag}
                    title="Aún no has comprado lotes"
                    description="Encuentra excedentes con descuento real, pedido mínimo claro y recogida coordinada."
                    actionHref="/marketplace"
                    actionLabel="Explorar lotes B2B"
                  />
                )}
              </>
            ) : (
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/80 bg-white p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-70"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 40% 60% at 100% 0%, rgba(245,158,11,0.12), transparent 60%)",
                  }}
                />
                <div className="relative max-w-xl">
                  <Badge variant="amber">
                    <Lock className="h-3 w-3" /> Exclusivo empresas
                  </Badge>
                  <h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] text-forest">
                    Los lotes B2B requieren cuenta de empresa
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-500">
                    Con una cuenta individual puedes reservar donaciones
                    gratuitas. Para comprar lotes con factura y condiciones B2B
                    necesitas una cuenta de empresa con RNC verificado, y el
                    tipo de cuenta se elige al registrarte.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Button asChild size="lg">
                      <Link href="/registro?tipo=empresa">
                        Crear cuenta de empresa
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                      <Link href="/donaciones">
                        <Gift className="h-4 w-4" /> Ver donaciones
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "reservas" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-forest">
                {purchases.length}{" "}
                {purchases.length === 1 ? "reserva" : "reservas"} en tu historial
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/donaciones">
                  Reservar otra donación <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            {purchases.length > 0 ? (
              <div className="space-y-3">
                {purchases.map((tx) => (
                  <DashboardTransactionCard
                    key={tx.id}
                    transaction={tx}
                    perspective="buyer"
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Gift}
                title="No tienes reservas todavía"
                description="Explora las donaciones gratuitas cerca de ti, reserva y recibe un ticket con QR para la recogida."
                actionHref="/donaciones"
                actionLabel="Explorar donaciones"
              />
            )}
            {donationPurchases.length > 0 && (
              <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/40 px-4 py-3 text-[11px] leading-relaxed text-emerald-900/70">
                <strong className="font-semibold">
                  {donationPurchases.length}{" "}
                  {donationPurchases.length === 1
                    ? "donación reservada"
                    : "donaciones reservadas"}
                </strong>{" "}
                en total. Presenta el código QR de cada ticket en el punto de
                recogida. Las reservas pendientes deben ser aprobadas por la
                empresa.
              </p>
            )}
          </div>
        )}

        {activeTab === "impacto" && (
          <ImpactAnalytics
            impact={impact}
            role={user.role}
            pendingCount={
              isCompany
                ? pendingIncoming.length
                : activeReservations.length
            }
          />
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white px-5 py-4">
        <p className="flex items-center gap-2 text-[11px] text-stone-500">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          {isCompany
            ? "¿Quieres ver cómo lo hacen otras empresas? Explora el marketplace."
            : "Comparte ReStock con alguien que pueda aprovechar estas donaciones."}
        </p>
        <Link
          href={isCompany ? "/marketplace" : "/donaciones"}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 hover:underline"
        >
          {isCompany ? "Explorar marketplace" : "Explorar donaciones"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
