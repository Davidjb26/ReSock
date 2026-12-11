"use client";

import { useState } from "react";
import { Gift, Lock, PackageOpen, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingActionDialog } from "@/components/listing-action-dialog";
import { PickupTicketModal } from "@/components/pickup-ticket-modal";
import type { ListingView, TicketData, Viewer } from "@/lib/types";

export function ListingDetailActions({
  listing,
  viewer,
}: {
  listing: ListingView;
  viewer: Viewer;
}) {
  const [actionOpen, setActionOpen] = useState(false);
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);

  const isDonation = listing.type === "DONATION";
  const isOwn = listing.sellerId === viewer.id;
  const canAct = isDonation
    ? viewer.role === "INDIVIDUAL"
    : viewer.role === "COMPANY";

  return (
    <div>
      <Button
        type="button"
        size="xl"
        className={`w-full ${
          isDonation && !isOwn ? "bg-emerald-600 hover:bg-emerald-700" : ""
        }`}
        onClick={() => setActionOpen(true)}
      >
        {isOwn ? (
          <>
            <PackageOpen className="h-4 w-4" /> Gestionar esta publicación
          </>
        ) : isDonation ? (
          canAct ? (
            <>
              <Gift className="h-4 w-4" /> Reservar gratis
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" /> Reservar con cuenta individual
            </>
          )
        ) : canAct ? (
          <>
            <ShoppingBag className="h-4 w-4" /> Comprar este lote
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" /> Comprar con cuenta de empresa
          </>
        )}
      </Button>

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
    </div>
  );
}
