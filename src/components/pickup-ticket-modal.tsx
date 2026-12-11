"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarDays,
  Check,
  Clock3,
  Gift,
  MapPin,
  PackageCheck,
  Printer,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TRANSACTION_STATUS_LABELS } from "@/lib/constants";
import type { TicketData } from "@/lib/types";

const TONE: Record<TicketData["status"], string> = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-emerald-100 text-emerald-900",
  PICKED_UP: "bg-teal-100 text-teal-900",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const NOTE: Record<TicketData["status"], string> = {
  PENDING:
    "Tu solicitud está pendiente de confirmación. La empresa revisará el stock y te avisará.",
  CONFIRMED:
    "¡Reserva confirmada! Presenta este código QR en el punto de recogida dentro del horario indicado.",
  PICKED_UP: "Este ticket ya se ha utilizado. ¡Gracias por darle una segunda vida!",
  CANCELLED: "Esta solicitud fue cancelada y ya no es válida para retirada.",
};

export function PickupTicketModal({
  open,
  onOpenChange,
  ticket,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TicketData | null;
}) {
  if (!ticket) return null;

  const isDonation = ticket.type === "DONATION";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] overflow-hidden p-0" hideClose>
        <DialogTitle className="sr-only">Ticket de retiro</DialogTitle>
        <DialogDescription className="sr-only">
          Comprobante digital con código QR para retirar tu pedido.
        </DialogDescription>

        <div data-print-ticket className="bg-white">
          <div className="relative overflow-hidden bg-forest px-6 pb-10 pt-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse 60% 90% at 90% -10%, rgba(16,185,129,0.5), transparent 60%), radial-gradient(ellipse 40% 50% at 0% 110%, rgba(245,158,11,0.25), transparent 60%)",
              }}
            />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-white/15 ring-1 ring-white/20">
                  {isDonation ? (
                    <Gift className="h-4 w-4 text-emerald-200" />
                  ) : (
                    <PackageCheck className="h-4 w-4 text-emerald-200" />
                  )}
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                    ReStock · Ticket de retiro
                  </p>
                  <p className="text-[11px] text-white/70">
                    {isDonation ? "Donación comunitaria" : "Pedido B2B"}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${TONE[ticket.status]}`}
              >
                {TRANSACTION_STATUS_LABELS[ticket.status]}
              </span>
            </div>
            <p className="relative mt-6 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-200/70">
              Código de retiro
            </p>
            <p className="relative mt-1 font-mono text-[26px] font-bold tracking-[0.06em] text-white">
              {ticket.code}
            </p>
          </div>

          <div className="relative -mt-4 rounded-t-[24px] bg-white px-6 pb-7 pt-7">
            <div className="mb-5 flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  {isDonation ? "Artículo donado" : "Lote reservado"}
                </p>
                <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-forest">
                  {ticket.title}
                </p>
              </div>
              <div className="shrink-0 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-center">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-stone-400">
                  Cant.
                </p>
                <p className="text-sm font-bold tabular-nums text-forest">
                  {ticket.quantity}
                </p>
                <p className="text-[9px] text-stone-400">{ticket.unit}</p>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50/60 px-4 py-4">
              <div className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-stone-200/70">
                <QRCodeSVG
                  value={`RESTOCK|${ticket.code}|${ticket.title}`}
                  size={130}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#064e3b"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Punto de recogida
                  </p>
                  <p className="mt-0.5 leading-relaxed text-stone-700">
                    {ticket.pickupAddress}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Horario
                  </p>
                  <p className="mt-0.5 leading-relaxed text-stone-700">
                    {ticket.pickupWindow}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Emitido
                  </p>
                  <p className="mt-0.5 text-stone-700">
                    {formatDate(ticket.createdAt, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-dashed border-stone-200 pt-4">
              <div className="text-[11px] leading-relaxed text-stone-500">
                <p className="font-semibold text-stone-700">
                  {ticket.sellerCompany ?? ticket.sellerName}
                </p>
                <p>Entrega a {ticket.buyerName}</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-stone-400">
                  {isDonation ? "Coste" : "Total"}
                </p>
                {isDonation ? (
                  <p className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                    <Check className="h-3.5 w-3.5" /> Gratis
                  </p>
                ) : (
                  <p className="text-sm font-bold tabular-nums text-forest">
                    {formatCurrency(ticket.totalAmount, { decimals: 2 })}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-stone-50 px-3 py-2.5 text-[10px] leading-relaxed text-stone-500">
              {NOTE[ticket.status]}
            </p>
          </div>
        </div>

        <div className="no-print flex items-center gap-2 border-t border-stone-100 bg-white px-5 py-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" /> Imprimir
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/dashboard?tab=reservas">Ver en mi panel</Link>
          </Button>
          <Button
            type="button"
            size="sm"
            className="ml-auto"
            onClick={() => onOpenChange(false)}
          >
            Entendido
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
