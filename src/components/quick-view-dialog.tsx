"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Clock3,
  Gift,
  HeartHandshake,
  Lock,
  MapPin,
  PackageOpen,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/avatar";
import { VerifiedMark } from "@/components/category-icon";
import { formatCurrency } from "@/lib/utils";
import type { ListingView, Viewer } from "@/lib/types";

export function QuickViewDialog({
  listing,
  viewer,
  open,
  onOpenChange,
  onAction,
}: {
  listing: ListingView;
  viewer: Viewer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: () => void;
}) {
  const isDonation = listing.type === "DONATION";
  const isOwn = listing.sellerId === viewer.id;
  const canAct = isDonation
    ? viewer.role === "INDIVIDUAL"
    : viewer.role === "COMPANY";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl overflow-hidden p-0"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <div className="grid md:grid-cols-[1.02fr_1fr]">
          <div className="relative h-60 overflow-hidden bg-stone-100 md:h-full md:min-h-[520px]">
            <Image
              src={listing.imageUrl}
              alt={listing.title}
              fill
              sizes="(max-width: 768px) 100vw, 420px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />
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
              {listing.isExpiringSoon && (
                <Badge variant="amber">
                  <Clock3 className="h-3 w-3" /> Expira pronto
                </Badge>
              )}
            </div>
            <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-[11px] font-medium text-white/90">
              <MapPin className="h-3.5 w-3.5" />
              {listing.location}
            </div>
          </div>

          <div className="flex max-h-[80dvh] flex-col overflow-y-auto p-6 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
              {listing.category} · {listing.createdLabel}
            </p>
            <DialogTitle className="mt-1.5 pr-2 text-[24px] leading-tight">
              {listing.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Vista rápida de {listing.title}
            </DialogDescription>

            <div className="mt-3 flex items-center gap-2">
              <Avatar
                src={listing.seller.avatar}
                name={listing.seller.companyName ?? listing.seller.name}
                className="h-6 w-6"
              />
              <span className="text-xs font-medium text-stone-600">
                {listing.seller.companyName ?? listing.seller.name}
              </span>
              <VerifiedMark />
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                {isDonation ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-[30px] font-extrabold tracking-tight text-emerald-600">
                      Gratis
                    </span>
                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      Donación
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-[30px] font-extrabold tracking-tight tabular-nums text-forest">
                      {formatCurrency(listing.price, { decimals: 2 })}
                    </span>
                    <span className="text-xs text-stone-400">
                      / {listing.unit}
                    </span>
                  </div>
                )}
                {!isDonation && listing.originalPrice && (
                  <p className="mt-0.5 flex items-center gap-2 text-[11px]">
                    <span className="text-stone-400 line-through">
                      {formatCurrency(listing.originalPrice, { decimals: 2 })}
                    </span>
                    {listing.savingsPercent !== null && (
                      <span className="font-bold text-emerald-700">
                        -{listing.savingsPercent}% sobre PVP
                      </span>
                    )}
                  </p>
                )}
              </div>
              <Badge variant={isDonation ? "default" : "outline"}>
                {isDonation
                  ? `Máx. ${listing.maxPerPerson ?? 2} por persona`
                  : `Mín. ${listing.minOrder} ${listing.unit}`}
              </Badge>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[10px] text-stone-400">
                <span>Stock disponible</span>
                <span className="tabular">
                  {listing.quantity} de {listing.initialQuantity} {listing.unit}
                </span>
              </div>
              <Progress
                value={listing.stockPercent}
                barClassName={
                  listing.stockPercent < 25 ? "bg-amber-500" : "bg-emerald-500"
                }
              />
            </div>

            <p className="mt-5 line-clamp-4 text-[13px] leading-relaxed text-stone-600">
              {listing.description}
            </p>

            {isDonation && listing.beneficiary && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-3">
                <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800/70">
                    Donación dirigida a
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-900">
                    {listing.beneficiary}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-2.5 rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 text-xs">
              <div className="flex items-start gap-2.5">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Recogida
                  </p>
                  <p className="mt-0.5 leading-relaxed text-stone-700">
                    {listing.pickupAddress}
                  </p>
                  <p className="mt-0.5 text-stone-500">{listing.pickupWindow}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock3 className="h-4 w-4 shrink-0 text-amber-500" />
                <p className="text-stone-600">{listing.expiresLabel ?? "Sin caducidad"}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <PackageOpen className="h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-stone-600">
                  {isDonation
                    ? `${listing.quantity} ${listing.unit} disponibles para la comunidad`
                    : `Pedido mínimo de ${listing.minOrder} ${listing.unit}`}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-stone-600">
                  {isDonation
                    ? "Reparto limitado por persona para evitar acaparamiento"
                    : "Compra B2B con factura y trazabilidad"}
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-6">
              <Button
                size="lg"
                className={
                  isDonation ? "bg-emerald-600 hover:bg-emerald-700" : ""
                }
                onClick={() => {
                  onOpenChange(false);
                  onAction();
                }}
              >
                {isOwn ? (
                  <>
                    <PackageOpen className="h-4 w-4" /> Gestionar publicación
                  </>
                ) : isDonation ? (
                  canAct ? (
                    <>
                      <Gift className="h-4 w-4" /> Reservar gratis
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" /> Solo personas
                    </>
                  )
                ) : canAct ? (
                  <>
                    <ShoppingBag className="h-4 w-4" /> Comprar lote
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Exclusivo empresas
                  </>
                )}
              </Button>
              <div className="flex items-center justify-between">
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/listing/${listing.id}`}>
                    Ver ficha completa
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <span className="flex items-center gap-1 text-[10px] text-stone-400">
                  <ShieldCheck className="h-3 w-3" /> Operación verificada
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
