import { z } from "zod";
import { CATEGORIES, PROVINCES, UNITS } from "@/lib/constants";

export const listingFormSchema = z
  .object({
    type: z.enum(["B2B_SALE", "DONATION"]),
    title: z
      .string()
      .min(8, "El título debe tener al menos 8 caracteres")
      .max(100, "Máximo 100 caracteres"),
    description: z
      .string()
      .min(30, "Cuéntanos un poco más: mínimo 30 caracteres")
      .max(1200, "Máximo 1.200 caracteres"),
    beneficiary: z.string().trim().max(120).optional(),
    category: z.enum(CATEGORIES, { message: "Selecciona una categoría" }),
    price: z.coerce.number().min(0, "El precio no puede ser negativo"),
    originalPrice: z.coerce.number().min(0).optional(),
    quantity: z.coerce
      .number()
      .int("Debe ser un número entero")
      .min(1, "La cantidad debe ser mayor que 0")
      .max(100000, "Máximo 100.000"),
    unit: z.enum(UNITS, { message: "Selecciona una unidad" }),
    minOrder: z.coerce.number().int().min(1, "Mínimo 1"),
    maxPerPerson: z.coerce.number().int().min(1).max(10).optional(),
    pickupAddress: z
      .string()
      .min(8, "Indica una dirección de recogida válida")
      .max(160),
    pickupWindow: z
      .string()
      .min(4, "Indica el horario de recogida")
      .max(80),
    location: z.enum(PROVINCES, { message: "Selecciona una provincia" }),
    expiresAt: z.string().min(1, "Selecciona una fecha de caducidad"),
    imageUrl: z.string().url("La imagen debe ser una URL válida"),
    weightKg: z.coerce.number().min(0.01, "Indica el peso por unidad").max(1000),
  })
  .superRefine((data, ctx) => {
    if (data.type === "B2B_SALE") {
      if (data.price <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["price"],
          message: "Indica un precio de liquidación mayor que 0",
        });
      }
      if (data.originalPrice && data.originalPrice <= data.price) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["originalPrice"],
          message: "El precio original debe ser mayor que el de liquidación",
        });
      }
      if (data.minOrder > data.quantity) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["minOrder"],
          message: "El pedido mínimo no puede superar el stock",
        });
      }
    }

    if (data.type === "DONATION" && !data.maxPerPerson) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["maxPerPerson"],
        message: "Define un límite de unidades por persona",
      });
    }
  });

export type ListingFormInput = z.input<typeof listingFormSchema>;
export type ListingFormValues = z.output<typeof listingFormSchema>;

export const registrationSchema = z
  .object({
    role: z.enum(["COMPANY", "INDIVIDUAL"]),
    name: z
      .string()
      .trim()
      .min(2, "Indica tu nombre")
      .max(80, "Máximo 80 caracteres"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Introduce un email válido")
      .max(120, "Máximo 120 caracteres"),
    location: z.enum(PROVINCES, { message: "Selecciona una provincia" }),
    phone: z.string().trim().max(30, "Máximo 30 caracteres").optional(),
    companyName: z
      .string()
      .trim()
      .max(120, "Máximo 120 caracteres")
      .optional(),
    taxId: z.string().trim().max(30, "Máximo 30 caracteres").optional(),
    password: z
      .string()
      .min(8, "Usa al menos 8 caracteres")
      .max(72, "Máximo 72 caracteres"),
    confirmPassword: z.string().min(1, "Repite tu contraseña"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden",
      });
    }

    if (data.role !== "COMPANY") return;

    if (!data.companyName || data.companyName.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["companyName"],
        message: "Indica el nombre de la empresa",
      });
    }
    if (!data.taxId || data.taxId.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["taxId"],
        message: "Indica un RNC válido",
      });
    }
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationValues = z.output<typeof registrationSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Introduce un email válido")
    .max(120, "Máximo 120 caracteres"),
  password: z.string().min(1, "Introduce tu contraseña").max(72),
});

export type LoginInput = z.input<typeof loginSchema>;
export type LoginValues = z.output<typeof loginSchema>;

export const purchaseSchema = z.object({
  listingId: z.string().min(1),
  quantity: z.coerce
    .number()
    .int("La cantidad debe ser un número entero")
    .min(1),
  note: z.string().max(300).optional(),
});

export const reservationSchema = purchaseSchema;

export const transactionResponseSchema = z.object({
  transactionId: z.string().min(1),
  action: z.enum(["CONFIRM", "REJECT", "COMPLETE", "CANCEL"]),
});

export function firstZodError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisa los datos del formulario";
}
