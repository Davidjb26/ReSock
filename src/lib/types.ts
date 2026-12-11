export type Role = "COMPANY" | "INDIVIDUAL";
export type ListingType = "B2B_SALE" | "DONATION";
export type ListingStatus = "ACTIVE" | "RESERVED" | "COMPLETED";
export type TransactionStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PICKED_UP"
  | "CANCELLED";

export type Viewer = {
  id: string;
  name: string;
  role: Role;
  companyName: string | null;
  location: string;
};

export type SellerSummary = {
  id: string;
  name: string;
  companyName: string | null;
  avatar: string | null;
  location: string;
  bio: string | null;
  taxId: string | null;
  verified: boolean;
};

export type ListingView = {
  id: string;
  title: string;
  description: string;
  beneficiary: string | null;
  category: string;
  type: ListingType;
  price: number;
  originalPrice: number | null;
  quantity: number;
  initialQuantity: number;
  unit: string;
  minOrder: number;
  maxPerPerson: number | null;
  pickupAddress: string;
  pickupWindow: string;
  location: string;
  imageUrl: string;
  status: ListingStatus;
  sellerId: string;
  weightKg: number;
  createdAt: string;
  expiresAt: string | null;
  seller: SellerSummary;
  /* Campos derivados para UI */
  expiresLabel: string | null;
  createdLabel: string;
  stockPercent: number;
  savingsPercent: number | null;
  isExpiringSoon: boolean;
  isNearby: boolean;
};

export type TicketData = {
  code: string;
  title: string;
  type: ListingType;
  quantity: number;
  unit: string;
  totalAmount: number;
  status: TransactionStatus;
  pickupAddress: string;
  pickupWindow: string;
  location: string;
  sellerName: string;
  sellerCompany: string | null;
  buyerName: string;
  createdAt: string;
  note?: string | null;
};

export type DashboardTransaction = {
  id: string;
  quantity: number;
  totalAmount: number;
  pickupCode: string;
  status: TransactionStatus;
  createdAt: string;
  note: string | null;
  listing: {
    id: string;
    title: string;
    imageUrl: string;
    type: ListingType;
    category: string;
    price: number;
    unit: string;
    pickupAddress: string;
    pickupWindow: string;
    location: string;
  };
  buyer: {
    id: string;
    name: string;
    companyName: string | null;
    avatar: string | null;
    location: string;
  };
  seller: {
    id: string;
    name: string;
    companyName: string | null;
    avatar: string | null;
    location: string;
  };
};

export type ActionResult =
  | { ok: true; message?: string; ticket?: TicketData }
  | { ok: false; error: string };

export type ImpactSummary = {
  kgSaved: number;
  tonsSaved: number;
  co2Saved: number;
  moneyRecovered: number;
  donationsDelivered: number;
  donationsShared: number;
  companiesCount: number;
  activeListings: number;
  pendingRequests: number;
  byCategory: { category: string; kg: number; amount: number }[];
};
