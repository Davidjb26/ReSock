"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Clock3,
  Gift,
  HeartHandshake,
  Lock,
  MapPin,
  Navigation,
  ShoppingBag,
  Eye,
  PackageOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/avatar";
import { VerifiedMark } from "@/components/category-icon";
import { TrustedBadge } from "@/components/trusted-badge";
import { QuickViewDialog } from "@/components/quick-view-dialog";
import { ListingActionDialog } from "@/components/listing-action-dialog";
import { PickupTicketModal } from "@/components/pickup-ticket-modal";
import { cn, formatCurrency } from "@/lib/utils";
import type { ListingView, TicketData, Viewer } from "@/lib/types";

export function ListingCard({
  listing,
  viewer,
  priority = false,
}: {
  listing: ListingView;
  viewer: Viewer;
  priority?: boolean;
}) {
  const [quickOpen, setQuickOpen] = useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);

  const isDonation = listing.type === "DONATION";
  const isOwn = listing.sellerId === viewer.id;
  const canAct = isDonation
    ? viewer.role === "INDIVIDUAL"
    : viewer.role === "COMPANY";

  const actionLabel = isOwn
    ? "Tu publicación"
    : isDonation
      ? canAct
        ? "Reservar"
        : "Solo personas"
      : canAct
        ? "Comprar"
        : "Solo empresas";

  return (
    <>
      <article
        className={cn(
          "card-lift group relative flex h-full flex-col overflow-hidden rounded-lg border bg-white",
          isDonation
            ? "border-emerald-200/70 hover:border-emerald-300"
            : "border-stone-200/80 hover:border-stone-300",
        )}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
          <Link
            href={`/listing/${listing.id}`}
            className="absolute inset-0 z-10"
            aria-label={`Ver ${listing.title}`}
          >
            <Image
              src={listing.imageUrl}
              alt={listing.title}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
              className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.045]"
            />
          </Link>
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-forest-deep/70 via-forest-deep/5 to-transparent" />

          <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-start justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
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
                  <Navigation className="h-3 w-3" /> Cerca
                </Badge>
              )}
            </div>
            {listing.isExpiringSoon && (
              <Badge variant="amber" className="shrink-0">
                <Clock3 className="h-3 w-3" /> Expira pronto
              </Badge>
            )}
          </div>

          <div className="absolute inset-x-3 bottom-3 z-30 flex items-end justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-white/90">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.location}</span>
              <span className="text-white/50">·</span>
              <span className="shrink-0 text-white/70">{listing.createdLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="pointer-events-auto inline-flex shrink-0 items-center gap-1 rounded-md bg-white/92 px-2.5 py-1.5 text-[10px] font-semibold text-forest backdrop-blur transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            >
              <Eye className="h-3 w-3" />
              Vista rápida
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-stone-400">
            {listing.category}
          </p>
          <Link
            href={`/listing/${listing.id}`}
            className="mt-1.5 line-clamp-2 font-serif text-[18px] font-medium leading-snug text-forest transition-colors group-hover:text-forest-soft"
          >
            {listing.title}
          </Link>

          <div className="mt-2.5 flex items-center gap-2">
            <Avatar
              src={listing.seller.avatar}
              name={listing.seller.companyName ?? listing.seller.name}
              className="h-5 w-5 text-[9px]"
            />
            <span className="truncate text-[11px] text-stone-500">
              {listing.seller.companyName ?? listing.seller.name}
            </span>
            <VerifiedMark />
            {listing.seller.taxId && <TrustedBadge className="ml-auto hidden sm:inline-flex" />}
          </div>

          {isDonation && listing.beneficiary && (
            <p className="mt-2.5 flex items-start gap-1.5 border-l border-emerald-300/70 pl-2 text-[10px] font-medium leading-snug text-emerald-800">
              <HeartHandshake className="mt-0.5 h-3 w-3 shrink-0" />
              <span className="line-clamp-1">Para {listing.beneficiary}</span>
            </p>
          )}

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              {isDonation ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-[26px] font-bold leading-none tracking-tight text-emerald-700">
                    Gratis
                  </span>
                  <span className="text-[11px] text-stone-400">
                    sin coste
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[23px] font-bold leading-none tracking-tight tabular-nums text-forest">
                      {formatCurrency(listing.price, { decimals: 2 })}
                    </span>
                    <span className="text-[11px] text-stone-400">
                      / {listing.unit}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[10.5px]">
                    {listing.originalPrice && (
                      <span className="text-stone-400 line-through">
                        {formatCurrency(listing.originalPrice, { decimals: 2 })}
                      </span>
                    )}
                    {listing.savingsPercent !== null && (
                      <span className="font-bold text-emerald-700">
                        -{listing.savingsPercent}%
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-medium text-stone-500">
                {isDonation
                  ? `Máx. ${listing.maxPerPerson ?? 2} / persona`
                  : `Mín. ${listing.minOrder} ${listing.unit}`}
              </p>
              <p className="mt-1 text-[10px] tabular-nums text-stone-400">
                {listing.quantity} disponibles
              </p>
            </div>
          </div>

          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between text-[9.5px]">
              <span className="text-stone-400">Stock disponible</span>
              <span className="font-semibold tabular-nums text-stone-500">
                {listing.stockPercent}%
              </span>
            </div>
            <Progress
              value={listing.stockPercent}
              barClassName={
                isDonation
                  ? "bg-emerald-500"
                  : listing.stockPercent < 25
                    ? "bg-amber-500"
                    : "bg-emerald-600"
              }
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-stone-500">
            <span className="flex items-center gap-1">
              <Clock3 className="h-3 w-3 text-stone-400" />
              {listing.pickupWindow}
            </span>
            {listing.expiresLabel && (
              <span
                className={cn(
                  "font-medium",
                  listing.isExpiringSoon ? "text-amber-600" : "text-stone-400",
                )}
              >
                · {listing.expiresLabel}
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center gap-2 border-t border-stone-200/70 pt-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 flex-1 px-2.5"
            >
              <Link href={`/listing/${listing.id}`}>
                Ver detalle
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setActionOpen(true)}
              className={cn(
                "h-9 flex-1 px-2.5",
                isDonation && !isOwn && "bg-forest hover:bg-forest-deep",
              )}
            >
              {isOwn ? (
                <PackageOpen className="h-3.5 w-3.5" />
              ) : isDonation ? (
                canAct ? (
                  <Gift className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )
              ) : canAct ? (
                <ShoppingBag className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span className="truncate">{actionLabel}</span>
            </Button>
          </div>
        </div>
      </article>

      <QuickViewDialog
        listing={listing}
        viewer={viewer}
        open={quickOpen}
        onOpenChange={setQuickOpen}
        onAction={() => setActionOpen(true)}
      />

      <ListingActionDialog
        listing={listing}
        viewer={viewer}
        open={actionOpen}
        onOpenChange={setActionOpen}
        onSuccess={(newTicket) => {
          setTicket(newTicket);
          window.setTimeout(() => setTicketOpen(true), 240);
        }}
      />

      <PickupTicketModal
        open={ticketOpen}
        onOpenChange={setTicketOpen}
        ticket={ticket}
      />
    </>
  );
}
