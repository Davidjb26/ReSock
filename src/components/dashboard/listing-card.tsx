"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  Eye,
  Gift,
  Loader2,
  Pause,
  Play,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { toggleListingStatus } from "@/actions/listings";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import type { ListingView } from "@/lib/types";

export function DashboardListingCard({ listing }: { listing: ListingView }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pending, setPending] = useState(false);
  const isDonation = listing.type === "DONATION";
  const isActive = listing.status === "ACTIVE";

  function toggle() {
    setPending(true);
    startTransition(async () => {
      const result = await toggleListingStatus(listing.id);
      if (result.ok) {
        toast.success(result.message ?? "Publicación actualizada");
        router.refresh();
      } else {
        toast.error(result.error);
      }
      setPending(false);
    });
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
        <Image
          src={listing.imageUrl}
          alt={listing.title}
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/45 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant={isDonation ? "donation" : "b2b"}>
            {isDonation ? (
              <>
                <Gift className="h-3 w-3" /> Donación
              </>
            ) : (
              <>
                <ShoppingBag className="h-3 w-3" /> Lote B2B
              </>
            )}
          </Badge>
          <Badge variant={isActive ? "default" : "muted"}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-stone-400"}`}
            />
            {isActive ? "Activa" : listing.quantity <= 0 ? "Agotada" : "Pausada"}
          </Badge>
        </div>
        <p className="absolute bottom-3 left-3 text-[10px] font-medium text-white/85">
          {listing.location} · {listing.category}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/listing/${listing.id}`}
          className="line-clamp-1 text-sm font-semibold text-forest transition hover:text-emerald-700"
        >
          {listing.title}
        </Link>
        <p className="mt-1 text-[10.5px] text-stone-400">
          Publicado {listing.createdLabel.toLowerCase()} · {listing.expiresLabel ?? "sin caducidad"}
        </p>

        <div className="mt-3 flex items-end justify-between gap-2">
          <p className="text-lg font-extrabold tabular-nums tracking-tight text-forest">
            {isDonation
              ? "Gratis"
              : formatCurrency(listing.price, { decimals: 2 })}
            {!isDonation && (
              <span className="text-[9px] font-normal text-stone-400">
                {" "}
                / {listing.unit}
              </span>
            )}
          </p>
          <p className="text-right text-[10px] text-stone-400">
            {listing.quantity} de {listing.initialQuantity}
            <br />
            {listing.unit}
          </p>
        </div>

        <div className="mt-2">
          <Progress
            value={listing.stockPercent}
            barClassName={
              listing.stockPercent < 25 ? "bg-amber-500" : "bg-emerald-600"
            }
          />
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-3.5">
          <Button asChild variant="outline" size="sm" className="h-8 flex-1 px-2">
            <Link href={`/listing/${listing.id}`}>
              <Eye className="h-3.5 w-3.5" /> Ver
              <ArrowUpRight className="ml-auto h-3 w-3 opacity-60" />
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isActive ? "ghost" : "secondary"}
            className="h-8 flex-1 px-2"
            disabled={isPending || (!isActive && listing.quantity <= 0)}
            onClick={toggle}
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isActive ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {isActive ? "Pausar" : "Reactivar"}
          </Button>
        </div>
      </div>
    </article>
  );
}
