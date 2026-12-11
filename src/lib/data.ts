import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, PROVINCES } from "@/lib/constants";
import { daysUntil, expiryLabel, getStockPercent, relativeDate } from "@/lib/utils";
import type {
  DashboardTransaction,
  ImpactSummary,
  ListingView,
  TicketData,
  TransactionStatus,
} from "@/lib/types";

export type ListingWithSeller = Prisma.ListingGetPayload<{
  include: { seller: true };
}>;

export function toListingView(
  listing: ListingWithSeller,
  viewerCity?: string | null,
): ListingView {
  const savingsPercent = listing.originalPrice
    ? Math.max(0, Math.round((1 - listing.price / listing.originalPrice) * 100))
    : null;

  return {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    beneficiary: listing.beneficiary,
    category: listing.category,
    type: listing.type,
    price: listing.price,
    originalPrice: listing.originalPrice,
    quantity: listing.quantity,
    initialQuantity: listing.initialQuantity,
    unit: listing.unit,
    minOrder: listing.minOrder,
    maxPerPerson: listing.maxPerPerson,
    pickupAddress: listing.pickupAddress,
    pickupWindow: listing.pickupWindow,
    location: listing.location,
    imageUrl: listing.imageUrl,
    status: listing.status,
    sellerId: listing.sellerId,
    weightKg: listing.weightKg,
    createdAt: listing.createdAt.toISOString(),
    expiresAt: listing.expiresAt?.toISOString() ?? null,
    seller: {
      id: listing.seller.id,
      name: listing.seller.name,
      companyName: listing.seller.companyName,
      avatar: listing.seller.avatar,
      location: listing.seller.location,
      bio: listing.seller.bio,
      taxId: listing.seller.taxId,
      verified: listing.seller.role === "COMPANY",
    },
    expiresLabel: expiryLabel(listing.expiresAt),
    createdLabel: relativeDate(listing.createdAt),
    stockPercent: getStockPercent(listing.quantity, listing.initialQuantity),
    savingsPercent,
    isExpiringSoon:
      listing.expiresAt !== null && daysUntil(listing.expiresAt) <= 3,
    isNearby: viewerCity
      ? listing.location.toLowerCase() === viewerCity.toLowerCase()
      : false,
  };
}

export type TransactionWithRelations = Prisma.TransactionGetPayload<{
  include: {
    listing: true;
    buyer: true;
    seller: true;
  };
}>;

export function toTicket(tx: TransactionWithRelations): TicketData {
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
    createdAt: tx.createdAt.toISOString(),
    note: tx.note,
  };
}

function toDashboardTransaction(
  tx: TransactionWithRelations,
): DashboardTransaction {
  return {
    id: tx.id,
    quantity: tx.quantity,
    totalAmount: tx.totalAmount,
    pickupCode: tx.pickupCode,
    status: tx.status,
    createdAt: tx.createdAt.toISOString(),
    note: tx.note,
    listing: {
      id: tx.listing.id,
      title: tx.listing.title,
      imageUrl: tx.listing.imageUrl,
      type: tx.listing.type,
      category: tx.listing.category,
      price: tx.listing.price,
      unit: tx.listing.unit,
      pickupAddress: tx.listing.pickupAddress,
      pickupWindow: tx.listing.pickupWindow,
      location: tx.listing.location,
    },
    buyer: {
      id: tx.buyer.id,
      name: tx.buyer.name,
      companyName: tx.buyer.companyName,
      avatar: tx.buyer.avatar,
      location: tx.buyer.location,
    },
    seller: {
      id: tx.seller.id,
      name: tx.seller.name,
      companyName: tx.seller.companyName,
      avatar: tx.seller.avatar,
      location: tx.seller.location,
    },
  };
}

const transactionInclude = {
  listing: true,
  buyer: true,
  seller: true,
} satisfies Prisma.TransactionInclude;

/* ─────────────────────────── Landing / impacto ─────────────────────────── */

export async function getGlobalImpact() {
  const [companiesCount, activeListings, transactions] = await Promise.all([
    prisma.user.count({ where: { role: Role.COMPANY } }),
    prisma.listing.count({ where: { status: "ACTIVE" } }),
    prisma.transaction.findMany({
      where: { status: { not: "CANCELLED" } },
      select: {
        status: true,
        quantity: true,
        totalAmount: true,
        listing: {
          select: { type: true, weightKg: true, category: true },
        },
      },
    }),
  ]);

  let kgSaved = 0;
  let moneyRecovered = 0;
  let donationsDelivered = 0;
  let donationsShared = 0;
  const byCategory = new Map<string, { kg: number; amount: number }>();

  for (const tx of transactions) {
    const kg = tx.quantity * (tx.listing.weightKg || 1);
    kgSaved += kg;

    const entry = byCategory.get(tx.listing.category) ?? { kg: 0, amount: 0 };
    entry.kg += kg;
    if (
      tx.listing.type === "B2B_SALE" &&
      (tx.status === "CONFIRMED" || tx.status === "PICKED_UP")
    ) {
      moneyRecovered += tx.totalAmount;
      entry.amount += tx.totalAmount;
    }
    byCategory.set(tx.listing.category, entry);

    if (tx.listing.type === "DONATION") {
      donationsShared += 1;
      if (tx.status === "PICKED_UP") donationsDelivered += 1;
    }
  }

  const impact: ImpactSummary = {
    kgSaved,
    tonsSaved: kgSaved / 1000,
    co2Saved: kgSaved * 2.5,
    moneyRecovered,
    donationsDelivered,
    donationsShared,
    companiesCount,
    activeListings,
    pendingRequests: 0,
    byCategory: Array.from(byCategory.entries()).map(([category, value]) => ({
      category,
      ...value,
    })),
  };

  return impact;
}

export async function getCategoryCounts() {
  const rows = await prisma.listing.groupBy({
    by: ["category"],
    where: { type: "B2B_SALE", status: "ACTIVE", expiresAt: { gte: new Date() } },
    _count: { _all: true },
  });

  return rows.reduce<Record<string, number>>((acc, row) => {
    acc[row.category] = row._count._all;
    return acc;
  }, {});
}

/* ─────────────────────────── Marketplace B2B ───────────────────────────── */

export type MarketplaceFilters = {
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  sort?: string;
};

export async function getMarketplaceListings(
  filters: MarketplaceFilters = {},
  viewerCity?: string | null,
) {
  const category = CATEGORIES.includes(filters.category as never)
    ? filters.category
    : undefined;
  const location = PROVINCES.includes(filters.location as never)
    ? filters.location
    : undefined;

  const where: Prisma.ListingWhereInput = {
    type: "B2B_SALE",
    status: "ACTIVE",
    expiresAt: { gte: new Date() },
    ...(category ? { category } : {}),
    ...(location ? { location } : {}),
    ...(filters.minPrice !== undefined
      ? { price: { gte: filters.minPrice } }
      : {}),
    ...(filters.maxPrice !== undefined
      ? {
          price: {
            ...(filters.minPrice !== undefined
              ? { gte: filters.minPrice }
              : {}),
            lte: filters.maxPrice,
          },
        }
      : {}),
    ...(filters.minStock !== undefined
      ? { quantity: { gte: filters.minStock } }
      : {}),
  };

  const listings = await prisma.listing.findMany({
    where,
    include: { seller: true },
    orderBy:
      filters.sort === "price-asc"
        ? { price: "asc" }
        : { createdAt: "desc" },
  });

  const views = listings.map((listing) => toListingView(listing, viewerCity));

  if (filters.sort === "discount") {
    views.sort((a, b) => (b.savingsPercent ?? 0) - (a.savingsPercent ?? 0));
  }

  return { listings: views, total: views.length };
}

function pickDiverseByCategory<T extends { category: string }>(
  items: T[],
  limit: number,
) {
  const picked: T[] = [];
  const used = new Set<string>();

  for (const item of items) {
    if (used.has(item.category)) continue;
    picked.push(item);
    used.add(item.category);
    if (picked.length === limit) return picked;
  }

  for (const item of items) {
    if (picked.includes(item)) continue;
    picked.push(item);
    if (picked.length === limit) return picked;
  }

  return picked;
}

export async function getFeaturedListings(limit = 3) {
  const listings = await prisma.listing.findMany({
    where: { type: "B2B_SALE", status: "ACTIVE", expiresAt: { gte: new Date() } },
    include: { seller: true },
    orderBy: { createdAt: "desc" },
    take: Math.max(limit * 4, 12),
  });

  return pickDiverseByCategory(
    listings.map((listing) => toListingView(listing)),
    limit,
  );
}

/* ─────────────────────────── Donaciones ────────────────────────────────── */

export type DonationFilters = {
  category?: string;
  location?: string;
  sort?: string;
};

export async function getDonationListings(
  filters: DonationFilters = {},
  viewerCity?: string | null,
) {
  const category = CATEGORIES.includes(filters.category as never)
    ? filters.category
    : undefined;
  const location = PROVINCES.includes(filters.location as never)
    ? filters.location
    : undefined;

  const listings = await prisma.listing.findMany({
    where: {
      type: "DONATION",
      status: "ACTIVE",
      expiresAt: { gte: new Date() },
      ...(category ? { category } : {}),
      ...(location ? { location } : {}),
    },
    include: { seller: true },
    orderBy:
      filters.sort === "recent"
        ? { createdAt: "desc" }
        : { expiresAt: "asc" },
  });

  let views = listings.map((listing) => toListingView(listing, viewerCity));

  if (!filters.sort || filters.sort === "nearby") {
    views = views.sort((a, b) => {
      if (a.isNearby !== b.isNearby) return a.isNearby ? -1 : 1;
      const aTime = a.expiresAt ? new Date(a.expiresAt).getTime() : Infinity;
      const bTime = b.expiresAt ? new Date(b.expiresAt).getTime() : Infinity;
      return aTime - bTime;
    });
  }

  return { listings: views, total: views.length };
}

export async function getFeaturedDonations(limit = 3, viewerCity?: string | null) {
  const data = await getDonationListings({}, viewerCity);
  return pickDiverseByCategory(data.listings, limit);
}

/* ─────────────────────────── Detalle ───────────────────────────────────── */

export async function getListingById(id: string, viewerCity?: string | null) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { seller: true },
  });

  if (!listing) return null;
  return toListingView(listing, viewerCity);
}

export async function getRelatedListings(
  listingId: string,
  category: string,
  type: "B2B_SALE" | "DONATION",
  limit = 3,
) {
  const listings = await prisma.listing.findMany({
    where: {
      id: { not: listingId },
      category,
      type,
      status: "ACTIVE",
      expiresAt: { gte: new Date() },
    },
    include: { seller: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return listings.map((listing) => toListingView(listing));
}

/* ─────────────────────────── Dashboard ─────────────────────────────────── */

export async function getDashboardData(userId: string, role: Role) {
  const [myListings, incoming, purchases] = await Promise.all([
    prisma.listing.findMany({
      where: { sellerId: userId },
      include: { seller: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { sellerId: userId },
      include: transactionInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { buyerId: userId },
      include: transactionInclude,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const relevant = role === Role.COMPANY ? incoming : purchases;
  const byCategoryMap = new Map<string, { kg: number; amount: number }>();
  let kgSaved = 0;
  let moneyRecovered = 0;
  let donationsDelivered = 0;
  let donationsShared = 0;

  for (const tx of relevant) {
    if (tx.status === "CANCELLED") continue;
    const kg = tx.quantity * (tx.listing.weightKg || 1);
    kgSaved += kg;
    const entry = byCategoryMap.get(tx.listing.category) ?? {
      kg: 0,
      amount: 0,
    };
    entry.kg += kg;

    if (tx.listing.type === "B2B_SALE") {
      if (tx.status === "CONFIRMED" || tx.status === "PICKED_UP") {
        moneyRecovered += tx.totalAmount;
        entry.amount += tx.totalAmount;
      }
    } else {
      donationsShared += 1;
      if (tx.status === "PICKED_UP") donationsDelivered += 1;
    }
    byCategoryMap.set(tx.listing.category, entry);
  }

  const impact: ImpactSummary = {
    kgSaved,
    tonsSaved: kgSaved / 1000,
    co2Saved: kgSaved * 2.5,
    moneyRecovered,
    donationsDelivered,
    donationsShared,
    companiesCount: new Set(
      relevant.map((tx) =>
        role === Role.COMPANY ? tx.buyerId : tx.sellerId,
      ),
    ).size,
    activeListings: myListings.filter((l) => l.status === "ACTIVE").length,
    pendingRequests: relevant.filter((tx) => tx.status === "PENDING").length,
    byCategory: Array.from(byCategoryMap.entries()).map(
      ([category, value]) => ({ category, ...value }),
    ),
  };

  return {
    myListings: myListings.map((listing) => toListingView(listing)),
    incoming: incoming.map(toDashboardTransaction),
    purchases: purchases.map(toDashboardTransaction),
    impact,
  };
}

export async function getTransactionForTicket(id: string) {
  const tx = await prisma.transaction.findUnique({
    where: { id },
    include: transactionInclude,
  });

  return tx;
}

export const transactionStatusLabels: Record<
  TransactionStatus,
  { label: string; tone: string; dot: string }
> = {
  PENDING: {
    label: "Pendiente",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  CONFIRMED: {
    label: "Confirmado",
    tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  PICKED_UP: {
    label: "Retirado",
    tone: "bg-teal-50 text-teal-800 border-teal-200",
    dot: "bg-teal-600",
  },
  CANCELLED: {
    label: "Cancelado",
    tone: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
};
