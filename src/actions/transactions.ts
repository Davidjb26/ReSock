"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUser } from "@/lib/session";
import {
  firstZodError,
  purchaseSchema,
  reservationSchema,
  transactionResponseSchema,
} from "@/lib/validations";
import { toTicket, type TransactionWithRelations } from "@/lib/data";
import type { ActionResult } from "@/lib/types";

const transactionInclude = {
  listing: true,
  buyer: true,
  seller: true,
} as const;

function generatePickupCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let raw = "";
  for (let i = 0; i < 8; i += 1) {
    raw += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RS-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

function revalidateSurfaces(listingId?: string) {
  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/donaciones");
  revalidatePath("/dashboard");
  if (listingId) revalidatePath(`/listing/${listingId}`);
}

export async function purchaseListing(data: unknown): Promise<ActionResult> {
  const parsed = purchaseSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: firstZodError(parsed.error) };
  }

  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Necesitas iniciar sesión." };
  }
  if (user.role !== "COMPANY") {
    return {
      ok: false,
      error:
        "Los lotes B2B son exclusivos para cuentas de empresa verificadas. Crea una cuenta de empresa para comprar.",
    };
  }

  const { listingId, quantity, note } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findUnique({
        where: { id: listingId },
        include: { seller: true },
      });

      if (!listing) throw new Error("La publicación ya no está disponible.");
      if (listing.type !== "B2B_SALE") {
        throw new Error("Este artículo pertenece a la sección de donaciones.");
      }
      if (listing.sellerId === user.id) {
        throw new Error("No puedes comprar tu propia publicación.");
      }
      if (listing.status !== "ACTIVE") {
        throw new Error("Este lote está pausado o ya se ha completado.");
      }
      if (quantity < listing.minOrder) {
        throw new Error(
          `El pedido mínimo es de ${listing.minOrder} ${listing.unit}.`,
        );
      }
      if (quantity > listing.quantity) {
        throw new Error(
          `Solo quedan ${listing.quantity} ${listing.unit} disponibles.`,
        );
      }
      if (listing.expiresAt && listing.expiresAt.getTime() < Date.now()) {
        throw new Error("Este lote ha caducado y ya no admite pedidos.");
      }

      const newQuantity = listing.quantity - quantity;
      const pickupCode = generatePickupCode();
      const totalAmount = Number((listing.price * quantity).toFixed(2));

      await tx.listing.update({
        where: { id: listingId },
        data: {
          quantity: newQuantity,
          status: newQuantity < listing.minOrder ? "COMPLETED" : "ACTIVE",
        },
      });

      const transaction = await tx.transaction.create({
        data: {
          listingId,
          buyerId: user.id,
          sellerId: listing.sellerId,
          quantity,
          totalAmount,
          pickupCode,
          status: "PENDING",
          note: note?.trim() || null,
        },
        include: transactionInclude,
      });

      return transaction as TransactionWithRelations;
    });

    revalidateSurfaces(listingId);

    return {
      ok: true,
      message: "Pedido B2B reservado. El vendedor debe confirmarlo.",
      ticket: toTicket(result),
    };
  } catch (error) {
    console.error("purchaseListing", error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos procesar el pedido. Inténtalo de nuevo.",
    };
  }
}

export async function reserveDonation(data: unknown): Promise<ActionResult> {
  const parsed = reservationSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: firstZodError(parsed.error) };
  }

  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Necesitas iniciar sesión." };
  }
  if (user.role !== "INDIVIDUAL") {
    return {
      ok: false,
      error:
        "Las donaciones están reservadas a cuentas individuales. Crea una cuenta individual para reservar.",
    };
  }

  const { listingId, quantity, note } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findUnique({
        where: { id: listingId },
        include: { seller: true },
      });

      if (!listing) throw new Error("La donación ya no está disponible.");
      if (listing.type !== "DONATION") {
        throw new Error("Este artículo es un lote comercial B2B.");
      }
      if (listing.status !== "ACTIVE") {
        throw new Error("Esta donación ya se ha completado o está pausada.");
      }
      if (quantity > listing.quantity) {
        throw new Error(
          `Solo quedan ${listing.quantity} ${listing.unit} disponibles.`,
        );
      }

      const maxPerPerson = listing.maxPerPerson ?? 2;
      if (quantity > maxPerPerson) {
        throw new Error(
          `El límite es de ${maxPerPerson} ${listing.unit} por persona.`,
        );
      }

      const existing = await tx.transaction.aggregate({
        where: {
          listingId,
          buyerId: user.id,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        _sum: { quantity: true },
      });

      const alreadyReserved = existing._sum.quantity ?? 0;
      if (alreadyReserved + quantity > maxPerPerson) {
        throw new Error(
          `Ya tienes ${alreadyReserved} ${listing.unit} reservadas. El límite por persona es ${maxPerPerson}.`,
        );
      }

      const newQuantity = listing.quantity - quantity;
      const pickupCode = generatePickupCode();

      await tx.listing.update({
        where: { id: listingId },
        data: {
          quantity: newQuantity,
          status: newQuantity <= 0 ? "COMPLETED" : "ACTIVE",
        },
      });

      const transaction = await tx.transaction.create({
        data: {
          listingId,
          buyerId: user.id,
          sellerId: listing.sellerId,
          quantity,
          totalAmount: 0,
          pickupCode,
          status: "PENDING",
          note: note?.trim() || null,
        },
        include: transactionInclude,
      });

      return transaction as TransactionWithRelations;
    });

    revalidateSurfaces(listingId);

    return {
      ok: true,
      message: "Solicitud de donación enviada. Tu ticket ya está disponible.",
      ticket: toTicket(result),
    };
  } catch (error) {
    console.error("reserveDonation", error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos reservar la donación. Inténtalo de nuevo.",
    };
  }
}

export async function respondToTransaction(data: unknown) {
  const parsed = transactionResponseSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false as const, error: firstZodError(parsed.error) };
  }

  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Necesitas iniciar sesión." };
  }
  const { transactionId, action } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.findUnique({
        where: { id: transactionId },
        include: { listing: true },
      });

      if (!transaction) throw new Error("La solicitud ya no existe.");

      const isSeller = transaction.sellerId === user.id;
      const isBuyer = transaction.buyerId === user.id;

      if (action === "CONFIRM") {
        if (!isSeller) throw new Error("No tienes permiso para confirmar.");
        if (transaction.status !== "PENDING") {
          throw new Error("Esta solicitud ya no está pendiente.");
        }
        await tx.transaction.update({
          where: { id: transactionId },
          data: { status: "CONFIRMED" },
        });
        return;
      }

      if (action === "COMPLETE") {
        if (!isSeller) throw new Error("No tienes permiso para completar.");
        if (transaction.status !== "CONFIRMED") {
          throw new Error("Primero debes confirmar la solicitud.");
        }
        await tx.transaction.update({
          where: { id: transactionId },
          data: { status: "PICKED_UP" },
        });
        return;
      }

      if (action === "REJECT") {
        if (!isSeller) throw new Error("No tienes permiso para rechazar.");
        if (transaction.status !== "PENDING") {
          throw new Error("Solo puedes rechazar solicitudes pendientes.");
        }
      }

      if (action === "CANCEL") {
        if (!isBuyer) throw new Error("No tienes permiso para cancelar.");
        if (transaction.status !== "PENDING") {
          throw new Error("Solo puedes cancelar solicitudes pendientes.");
        }
      }

      // REJECT o CANCEL: liberamos el stock reservado.
      await tx.transaction.update({
        where: { id: transactionId },
        data: { status: "CANCELLED" },
      });

      await tx.listing.update({
        where: { id: transaction.listingId },
        data: {
          quantity: { increment: transaction.quantity },
          status: "ACTIVE",
        },
      });
    });

    revalidateSurfaces();

    const messages: Record<typeof action, string> = {
      CONFIRM: "Solicitud confirmada. El comprador ya puede retirar.",
      REJECT: "Solicitud rechazada. El stock vuelve a estar disponible.",
      COMPLETE: "Pedido marcado como retirado. ¡Gracias!",
      CANCEL: "Solicitud cancelada. El stock vuelve a estar disponible.",
    };

    return { ok: true as const, message: messages[action] };
  } catch (error) {
    console.error("respondToTransaction", error);
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos actualizar la solicitud.",
    };
  }
}
