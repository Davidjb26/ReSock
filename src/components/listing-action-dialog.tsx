"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Gift,
  Info,
  Loader2,
  Lock,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { purchaseListing, reserveDonation } from "@/actions/transactions";
import { formatCurrency } from "@/lib/utils";
import type { ListingView, TicketData, Viewer } from "@/lib/types";

export function ListingActionDialog({
  listing,
  viewer,
  open,
  onOpenChange,
  onSuccess,
}: {
  listing: ListingView;
  viewer: Viewer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (ticket: TicketData) => void;
}) {
  const router = useRouter();
  const isDonation = listing.type === "DONATION";
  const isOwn = listing.sellerId === viewer.id;
  const restricted = isDonation
    ? viewer.role !== "INDIVIDUAL"
    : viewer.role !== "COMPANY";

  const maxQuantity = isDonation
    ? Math.min(
        listing.quantity,
        listing.maxPerPerson ?? 2,
      )
    : listing.quantity;
  const minQuantity = isDonation ? 1 : listing.minOrder;

  const [quantity, setQuantity] = useState(minQuantity);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      setQuantity(minQuantity);
      setNote("");
      setError(null);
    }
  }, [open, minQuantity, listing.id]);

  const total = isDonation ? 0 : listing.price * quantity;
  const savings =
    !isDonation && listing.originalPrice
      ? (listing.originalPrice - listing.price) * quantity
      : 0;

  function clampQuantity(next: number) {
    return Math.min(Math.max(next, minQuantity), maxQuantity);
  }

  function handleSubmit() {
    setError(null);

    if (quantity < minQuantity) {
      setError(
        isDonation
          ? "Selecciona al menos una unidad."
          : `El pedido mínimo es de ${listing.minOrder} ${listing.unit}.`,
      );
      return;
    }

    if (quantity > maxQuantity) {
      setError(
        isDonation
          ? `El límite por persona es de ${listing.maxPerPerson ?? 2} ${listing.unit}.`
          : `Solo quedan ${listing.quantity} ${listing.unit} disponibles.`,
      );
      return;
    }

    startTransition(async () => {
      const payload = { listingId: listing.id, quantity, note };
      const result = isDonation
        ? await reserveDonation(payload)
        : await purchaseListing(payload);

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? "Solicitud registrada");
      onOpenChange(false);
      if (result.ticket) onSuccess?.(result.ticket);
      router.refresh();
    });
  }

  if (isOwn) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogTitle className="sr-only">Tu publicación</DialogTitle>
          <DialogDescription className="sr-only">
            Gestiona esta publicación desde tu panel.
          </DialogDescription>
          <div className="py-2 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
              <PackageCheck className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-forest">
              Esta publicación es tuya
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-stone-500">
              Gestiona el stock, aprueba solicitudes y consulta el impacto desde
              tu panel de empresa.
            </p>
            <div className="mt-6 grid gap-2">
              <Button asChild size="lg">
                <Link href="/dashboard?tab=publicaciones">
                  Ir a mis publicaciones <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>
                Seguir explorando
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (restricted) {
    const isCompanyViewingDonation = isDonation;

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md overflow-hidden">
          <DialogTitle className="sr-only">
            Acceso restringido por tipo de cuenta
          </DialogTitle>
          <DialogDescription className="sr-only">
            El tipo de cuenta se elige al registrarte.
          </DialogDescription>
          <div className="py-2 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
              <Lock className="h-6 w-6" />
            </span>
            <Badge variant="amber" className="mt-4">
              {isCompanyViewingDonation ? "Solo personas" : "Solo empresas"}
            </Badge>
            <h2 className="mt-3 text-xl font-semibold leading-snug text-forest">
              {isCompanyViewingDonation
                ? "Las donaciones son para cuentas individuales"
                : "Este lote B2B es exclusivo para empresas verificadas"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
              {isCompanyViewingDonation
                ? "Para garantizar un reparto justo, las reservas gratuitas están limitadas a cuentas individuales. Crea una cuenta individual para reservar este artículo. Como empresa puedes donar alimentos a fundaciones, residencias y comedores sociales."
                : "Los pedidos comerciales requieren una cuenta de empresa con RNC verificado. Crea una cuenta de empresa para comprar este lote con condiciones B2B."}
            </p>

            <div className="mx-auto mt-5 max-w-xs space-y-2 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 text-left">
              {(isCompanyViewingDonation
                ? [
                    "Máximo de unidades por persona",
                    "Ticket QR con código de retiro",
                    "100 % gratuito, sin coste oculto",
                  ]
                : [
                    "Precios por lote o unidad",
                    "Pedido mínimo garantizado",
                    "Facturación y trazabilidad completa",
                  ]
              ).map((item) => (
                <p
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-stone-600"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {item}
                </p>
              ))}
            </div>

            <div className="mt-6 grid gap-2">
              <Button asChild size="lg">
                <Link
                  href={
                    isCompanyViewingDonation
                      ? "/registro?tipo=individual"
                      : "/registro?tipo=empresa"
                  }
                >
                  {isCompanyViewingDonation
                    ? "Crear cuenta individual"
                    : "Crear cuenta de empresa"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href={isCompanyViewingDonation ? "/marketplace" : "/donaciones"}>
                  {isCompanyViewingDonation
                    ? "Explorar lotes B2B"
                    : "Explorar donaciones gratuitas"}
                </Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const quickOptions = isDonation
    ? Array.from({ length: Math.min(maxQuantity, 3) }, (_, index) => index + 1)
    : [
        minQuantity,
        Math.max(
          minQuantity,
          Math.min(maxQuantity, Math.ceil(listing.quantity / 2 / minQuantity) * minQuantity),
        ),
        maxQuantity,
      ].filter((value, index, array) => array.indexOf(value) === index);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[480px]"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <DialogTitle className="flex items-center gap-2">
          {isDonation ? (
            <Gift className="h-5 w-5 text-emerald-600" />
          ) : (
            <ShoppingBag className="h-5 w-5 text-forest" />
          )}
          {isDonation ? "Reservar esta donación" : "Comprar este lote"}
        </DialogTitle>
        <DialogDescription>
          {isDonation
            ? "Sin coste. Reserva ahora y recoge en el punto indicado."
            : "Reserva el stock ahora. El vendedor confirmará el pedido."}
        </DialogDescription>

        <div className="mt-5 rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-forest">
                {listing.title}
              </p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                {listing.seller.companyName ?? listing.seller.name} ·{" "}
                {listing.location}
              </p>
            </div>
            {isDonation ? (
              <Badge variant="donation" className="border-emerald-200 bg-emerald-50">
                GRATIS
              </Badge>
            ) : (
              <span className="shrink-0 text-sm font-bold tabular-nums text-forest">
                {formatCurrency(listing.price, { decimals: 2 })}
                <span className="text-[10px] font-normal text-stone-400">
                  /{listing.unit}
                </span>
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-stone-500">
            <Info className="h-3.5 w-3.5" />
            {isDonation ? (
              <span>
                Límite de {listing.maxPerPerson ?? 2} {listing.unit} por persona ·
                quedan {listing.quantity}
              </span>
            ) : (
              <span>
                Pedido mínimo {listing.minOrder} {listing.unit} · quedan{" "}
                {listing.quantity}
              </span>
            )}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-stone-700">
              Cantidad
            </label>
            <span className="text-[11px] text-stone-400">
              {listing.unit}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-11 flex-1 items-center rounded-xl border border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((value) => clampQuantity(value - 1))}
                disabled={quantity <= minQuantity}
                className="grid h-full w-10 place-items-center rounded-l-xl text-stone-500 transition hover:bg-stone-50 disabled:opacity-30"
                aria-label="Reducir cantidad"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={minQuantity}
                max={maxQuantity}
                value={quantity}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setQuantity(
                    Number.isNaN(next) ? minQuantity : clampQuantity(next),
                  );
                }}
                className="h-full w-full min-w-0 border-0 bg-transparent text-center text-sm font-bold tabular-nums text-forest outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                aria-label="Cantidad"
              />
              <button
                type="button"
                onClick={() => setQuantity((value) => clampQuantity(value + 1))}
                disabled={quantity >= maxQuantity}
                className="grid h-full w-10 place-items-center rounded-r-xl text-stone-500 transition hover:bg-stone-50 disabled:opacity-30"
                aria-label="Aumentar cantidad"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {quickOptions.map((option, index) => (
              <button
                key={option}
                type="button"
                onClick={() => setQuantity(option)}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                  quantity === option
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-stone-200 bg-white text-stone-500 hover:border-emerald-200"
                }`}
              >
                {isDonation
                  ? `${option} ${option === 1 ? "unidad" : "unidades"}`
                  : index === 0
                    ? `Mínimo · ${option}`
                    : option === maxQuantity
                      ? `Todo · ${option}`
                      : `${option}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="order-note"
            className="text-sm font-medium text-stone-700"
          >
            Nota para el vendedor{" "}
            <span className="font-normal text-stone-400">(opcional)</span>
          </label>
          <textarea
            id="order-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={300}
            rows={2}
            placeholder={
              isDonation
                ? "Ej. Paso a recoger el jueves por la tarde."
                : "Ej. Necesitamos factura a nombre de la empresa."
            }
            className="mt-1.5 flex w-full resize-none rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-ink transition placeholder:text-stone-400 focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-stone-600">
              {isDonation ? "Coste total" : "Total del pedido"}
            </span>
            <span className="text-lg font-extrabold tabular-nums text-forest">
              {isDonation ? "Gratis" : formatCurrency(total, { decimals: 2 })}
            </span>
          </div>
          {!isDonation && (
            <div className="mt-1 flex items-center justify-between text-[11px] text-stone-500">
              <span>
                {quantity} × {formatCurrency(listing.price, { decimals: 2 })}
              </span>
              {savings > 0 && (
                <span className="font-semibold text-emerald-700">
                  Ahorras {formatCurrency(savings, { decimals: 0 })}
                </span>
              )}
            </div>
          )}
          {isDonation && (
            <p className="mt-1 text-[11px] text-emerald-700">
              Financiado por la empresa donante. Sin pagos ni comisiones.
            </p>
          )}
        </div>

        {error && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}

        <Button
          type="button"
          size="lg"
          className="mt-4 w-full"
          disabled={isPending || maxQuantity < minQuantity}
          onClick={handleSubmit}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isDonation ? (
            <Gift className="h-4 w-4" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          {isPending
            ? "Procesando…"
            : isDonation
              ? "Generar ticket de retiro"
              : `Reservar por ${formatCurrency(total, { decimals: 2 })}`}
        </Button>

        <p className="mt-2.5 flex items-start gap-1.5 text-[10px] leading-relaxed text-stone-400">
          <Lock className="mt-0.5 h-3 w-3 shrink-0" />
          {isDonation
            ? "Al reservar aceptas el límite por persona y el horario de recogida. Recibirás un código QR único."
            : "Al confirmar se descuenta el stock y se genera un ticket de retiro. El pago se coordina con la empresa vendedora."}
        </p>
      </DialogContent>
    </Dialog>
  );
}
