export const CATEGORIES = [
  "Alimentos",
  "Textil",
  "Construcción",
  "Electrónica",
  "Mobiliario",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_DESCRIPTIONS: Record<Category, string> = {
  Alimentos: "Despensa, frescos y bebidas",
  Textil: "Prendas, tejidos y hogar",
  Construcción: "Materiales, obra y acabados",
  Electrónica: "Equipos, componentes y accesorios",
  Mobiliario: "Oficina, hogar y hostelería",
};

export const PROVINCES = [
  "Distrito Nacional",
  "Azua",
  "Bahoruco",
  "Barahona",
  "Dajabón",
  "Duarte",
  "El Seibo",
  "Elías Piña",
  "Espaillat",
  "Hato Mayor",
  "Hermanas Mirabal",
  "Independencia",
  "La Altagracia",
  "La Romana",
  "La Vega",
  "María Trinidad Sánchez",
  "Monseñor Nouel",
  "Monte Cristi",
  "Monte Plata",
  "Pedernales",
  "Peravia",
  "Puerto Plata",
  "Samaná",
  "San Cristóbal",
  "San José de Ocoa",
  "San Juan",
  "San Pedro de Macorís",
  "Sánchez Ramírez",
  "Santiago",
  "Santiago Rodríguez",
  "Santo Domingo",
  "Valverde",
] as const;

export type Province = (typeof PROVINCES)[number];

export const UNITS = [
  "unidades",
  "cajas",
  "kg",
  "litros",
  "rollos",
  "m²",
  "palés",
  "prendas",
  "packs",
  "garrafas",
  "botes",
  "juegos",
  "piezas",
] as const;

export type Unit = (typeof UNITS)[number];

export const DEMO_COMPANY_EMAIL = "marta@alimentanorte.do";
export const DEMO_INDIVIDUAL_EMAIL = "lucia@email.com";
export const DEMO_PASSWORD = "demo1234";

export const SESSION_COOKIE = "restock_session";

export const LISTING_TYPE_LABELS = {
  B2B_SALE: "Lote B2B",
  DONATION: "Donación",
} as const;

export const TRANSACTION_STATUS_LABELS = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmado",
  PICKED_UP: "Retirado",
  CANCELLED: "Cancelado",
} as const;

export const MARKETPLACE_SORTS = [
  { value: "recent", label: "Más recientes" },
  { value: "price-asc", label: "Precio más bajo" },
  { value: "discount", label: "Mayor descuento" },
] as const;

export const DONATION_SORTS = [
  { value: "nearby", label: "Cerca de ti" },
  { value: "expires", label: "Caducan antes" },
  { value: "recent", label: "Más recientes" },
] as const;

export const PRESET_IMAGES = [
  {
    label: "Alimentación",
    category: "Alimentos",
    url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Frescos",
    category: "Alimentos",
    url: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Panadería",
    category: "Alimentos",
    url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Textil",
    category: "Textil",
    url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Denim",
    category: "Textil",
    url: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Hogar",
    category: "Mobiliario",
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Oficina",
    category: "Mobiliario",
    url: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Construcción",
    category: "Construcción",
    url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Reforma",
    category: "Construcción",
    url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Tecnología",
    category: "Electrónica",
    url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Dispositivos",
    category: "Electrónica",
    url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Bodega",
    category: "Alimentos",
    url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=80",
  },
] as const;

export const DEFAULT_WEIGHT_BY_CATEGORY: Record<Category, number> = {
  Alimentos: 0.5,
  Textil: 0.4,
  Construcción: 5,
  Electrónica: 1.5,
  Mobiliario: 8,
};
