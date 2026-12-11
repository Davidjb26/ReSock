"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  Check,
  Clock3,
  Gift,
  Loader2,
  PackageCheck,
  QrCode,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { respondToTransaction } from "@/actions/transactions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PickupTicketModal } from "@/components/pickup-ticket-modal";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TRANSACTION_STATUS_LABELS } from "@/lib/constants";
import type { DashboardTransaction, TicketData } from "@/lib/types";

const TONE: Record<DashboardTransaction["status"], string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PICKED_UP: "border-teal-200 bg-teal-50 text-teal-800",
  CANCELLED: "border-stone-200 bg-stone-100 text-stone-500",
};

const DOT: Record<DashboardTransaction["status"], string> = {
  PENDING: "bg-amber-500",
  CONFIRMED: "bg-emerald-500",
  PICKED_UP: "bg-teal-600",
  CANCELLED: "bg-stone-400",
};

function toTicket(tx: DashboardTransaction): TicketData {
  return {
    code: tx.pickupCode,
    title: tx.listing.title,
    type: tx.listing.type,
    quantity: tx.quantity,
    unit: tx.listing.unit,
    totalAmount: tx.totalAmount,
    status: tx.status,
    pickupAddress: tx.listing.pickupAddress,
    pickupWindow: tx.listing.pickupWindow,
    location: tx.listing.location,
    sellerName: tx.seller.name,
    sellerCompany: tx.seller.companyName,
    buyerName: tx.buyer.name,
    createdAt: tx.createdAt,
    note: tx.note,
  };
}

export function DashboardTransactionCard({
  transaction,
  perspective,
}: {
  transaction: DashboardTransaction;
  perspective: "seller" | "buyer";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);

  const isDonation = transaction.listing.type === "DONATION";
  const counterpart =
    perspective === "seller" ? transaction.buyer : transaction.seller;

  function run(action: "CONFIRM" | "REJECT" | "COMPLETE" | "CANCEL") {
    setPendingAction(action);
    startTransition(async () => {
      const result = await respondToTransaction({
        transactionId: transaction.id,
        action,
      });
      if (result.ok) {
        toast.success(result.message ?? "Solicitud actualizada");
        router.refresh();
      } else {
        toast.error(result.error);
      }
      setPendingAction(null);
    });
  }

  return (
    <>
      <article className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href={`/listing/${transaction.listing.id}`}
            className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:h-24 sm:w-32"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={transaction.listing.imageUrl}
              alt={transaction.listing.title}
              className="h-full w-full object-cover transition duration-500 hover:scale-105"
            />
            <span className="absolute left-1.5 top-1.5">
              <Badge
                variant={isDonation ? "donation" : "b2b"}
                className="px-1.5 py-0.5 text-[8px]"
              >
                {isDonation ? (
                  <>
                    <Gift className="h-2.5 w-2.5" /> Donación
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-2.5 w-2.5" /> B2B
                  </>
                )}
              </Badge>
            </span>
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/listing/${transaction.listing.id}`}
                  className="line-clamp-1 text-sm font-semibold text-forest transition hover:text-emerald-700"
                >
                  {transaction.listing.title}
                </Link>
                <p className="mt-0.5 text-[10.5px] text-stone-400">
                  {formatDate(transaction.createdAt, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · Ref. {transaction.pickupCode}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TONE[transaction.status]}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${DOT[transaction.status]}`} />
                {TRANSACTION_STATUS_LABELS[transaction.status]}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-stone-500">
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-stone-400" />
                <span className="font-medium text-stone-600">
                  {counterpart.companyName ?? counterpart.name}
                </span>
                <span className="text-stone-400">
                  ({perspective === "seller" ? "comprador" : "vendedor"})
                </span>
              </span>
              <span className="flex items-center gap-1">
                <PackageCheck className="h-3.5 w-3.5 text-stone-400" />
                {transaction.quantity} {transaction.listing.unit}
              </span>
              <span className="flex items-center gap-1">
                <Store className="h-3.5 w-3.5 text-stone-400" />
                {transaction.listing.location}
              </span>
              <span className="font-semibold tabular-nums text-forest">
                {isDonation
                  ? "Gratis"
                  : formatCurrency(transaction.totalAmount, { decimals: 2 })}
              </span>
            </div>

            {transaction.note && (
              <p className="mt-2.5 rounded-lg bg-stone-50 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-stone-500">
                “{transaction.note}”
              </p>
            )}

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {perspective === "seller" && transaction.status === "PENDING" && (
                <>
                  <Button
                    size="sm"
                    disabled={isPending}
                    onClick={() => run("CONFIRM")}
                  >
                    {pendingAction === "CONFIRM" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Confirmar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => run("REJECT")}
                  >
                    {pendingAction === "REJECT" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-3.5 w-3.5" />
                    )}
                    Rechazar
                  </Button>
                </>
              )}

              {perspective === "seller" && transaction.status === "CONFIRMED" && (
                <Button
                  size="sm"
                  disabled={isPending}
                  onClick={() => run("COMPLETE")}
                >
                  {pendingAction === "COMPLETE" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <PackageCheck className="h-3.5 w-3.5" />
                  )}
                  Marcar como retirado
                </Button>
              )}

              {perspective === "buyer" && transaction.status === "PENDING" && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => run("CANCEL")}
                >
                  {pendingAction === "CANCEL" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <X className="h-3.5 w-3.5" />
                  )}
                  Cancelar solicitud
                </Button>
              )}

              {transaction.status !== "CANCELLED" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5"
                  onClick={() => setTicketOpen(true)}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Ver ticket
                </Button>
              )}

              {transaction.status === "PICKED_UP" && (
                <span className="flex items-center gap-1 text-[10px] font-medium text-teal-700">
                  <Clock3 className="h-3 w-3" /> Completado
                </span>
              )}

              <Link
                href={`/listing/${transaction.listing.id}`}
                className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-800 hover:underline"
              >
                Ver publicación
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </article>

      <PickupTicketModal
        open={ticketOpen}
        onOpenChange={setTicketOpen}
        ticket={toTicket(transaction)}
      />
    </>
  );
}
