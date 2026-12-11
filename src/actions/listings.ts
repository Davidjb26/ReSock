"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUser } from "@/lib/session";
import { DEFAULT_WEIGHT_BY_CATEGORY } from "@/lib/constants";
import { listingFormSchema, firstZodError } from "@/lib/validations";
import type { ActionResult } from "@/lib/types";
import { Role } from "@prisma/client";

function revalidateSurfaces() {
  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/donaciones");
  revalidatePath("/dashboard");
}

export async function createListing(data: unknown): Promise<ActionResult> {
  const parsed = listingFormSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: firstZodError(parsed.error) };
  }

  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Necesitas iniciar sesión." };
  }
  if (user.role !== Role.COMPANY) {
    return {
      ok: false,
      error:
        "Solo las cuentas de empresa verificadas pueden publicar. Crea una cuenta de empresa para continuar.",
    };
  }

  const values = parsed.data;
  const expiresAt = new Date(`${values.expiresAt}T20:00:00`);

  if (Number.isNaN(expiresAt.getTime())) {
    return { ok: false, error: "La fecha de caducidad no es válida." };
  }

  if (expiresAt.getTime() < Date.now()) {
    return { ok: false, error: "La fecha de caducidad debe estar en el futuro." };
  }

  const isDonation = values.type === "DONATION";

  try {
    const listing = await prisma.listing.create({
      data: {
        title: values.title.trim(),
        description: values.description.trim(),
        beneficiary: isDonation ? values.beneficiary?.trim() || null : null,
        category: values.category,
        type: values.type,
        price: isDonation ? 0 : values.price,
        originalPrice:
          !isDonation && values.originalPrice && values.originalPrice > 0
            ? values.originalPrice
            : null,
        quantity: values.quantity,
        initialQuantity: values.quantity,
        unit: values.unit,
        minOrder: isDonation ? 1 : values.minOrder,
        maxPerPerson: isDonation ? (values.maxPerPerson ?? 2) : null,
        pickupAddress: values.pickupAddress.trim(),
        pickupWindow: values.pickupWindow.trim(),
        location: values.location,
        expiresAt,
        imageUrl: values.imageUrl,
        weightKg:
          values.weightKg ||
          DEFAULT_WEIGHT_BY_CATEGORY[values.category] ||
          1,
        status: "ACTIVE",
        sellerId: user.id,
      },
    });

    revalidateSurfaces();

    return {
      ok: true,
      message: isDonation
        ? "Donación publicada. Gracias por darle una segunda vida."
        : "Lote publicado correctamente.",
      ticket: undefined,
    };
  } catch (error) {
    console.error("createListing", error);
    return {
      ok: false,
      error: "No pudimos guardar la publicación. Inténtalo de nuevo.",
    };
  }
}

export async function toggleListingStatus(listingId: string) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Necesitas iniciar sesión." };
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
  });

  if (!listing || listing.sellerId !== user.id) {
    return { ok: false as const, error: "Publicación no encontrada." };
  }

  if (listing.status === "ACTIVE") {
    await prisma.listing.update({
      where: { id: listingId },
      data: { status: "COMPLETED" },
    });
    revalidateSurfaces();
    return {
      ok: true as const,
      message: "Publicación pausada. Ya no aparece en el catálogo.",
    };
  }

  if (listing.quantity <= 0) {
    return {
      ok: false as const,
      error: "No puedes reactivar una publicación sin stock disponible.",
    };
  }

  await prisma.listing.update({
    where: { id: listingId },
    data: { status: "ACTIVE" },
  });
  revalidateSurfaces();

  return { ok: true as const, message: "Publicación reactivada." };
}
