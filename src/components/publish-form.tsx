"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Gift,
  HeartHandshake,
  ImagePlus,
  Leaf,
  Loader2,
  MapPin,
  PackageOpen,
  Recycle,
  ShoppingBag,
  Store,
  Tag,
  TrendingDown,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { createListing } from "@/actions/listings";
import {
  listingFormSchema,
  type ListingFormInput,
  type ListingFormValues,
} from "@/lib/validations";
import {
  CATEGORIES,
  PROVINCES,
  DEFAULT_WEIGHT_BY_CATEGORY,
  PRESET_IMAGES,
  UNITS,
} from "@/lib/constants";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/avatar";
import { CategoryIcon } from "@/components/category-icon";

type PublishUser = {
  name: string;
  companyName: string | null;
  avatar: string | null;
  location: string;
};

export function PublishForm({
  user,
  defaultExpiry,
}: {
  user: PublishUser;
  defaultExpiry: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    mode: "onBlur",
    defaultValues: {
      type: "B2B_SALE",
      title: "",
      description: "",
      category: "Alimentos",
      price: 1.5,
      originalPrice: 3,
      quantity: 100,
      unit: "unidades",
      minOrder: 10,
      maxPerPerson: 2,
      pickupAddress: "",
      pickupWindow: "",
      location: user.location as ListingFormValues["location"],
      expiresAt: defaultExpiry,
      imageUrl: PRESET_IMAGES[0].url,
      weightKg: DEFAULT_WEIGHT_BY_CATEGORY.Alimentos,
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const values = watch();
  const isDonation = values.type === "DONATION";

  const numeric = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const price = numeric(values.price);
  const originalPrice = numeric(values.originalPrice);
  const quantity = numeric(values.quantity);
  const weightKg = numeric(values.weightKg);

  const discount =
    !isDonation && originalPrice > price && originalPrice > 0
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;
  const totalValue = quantity * price;
  const totalWeight = quantity * weightKg;
  const co2 = totalWeight * 2.5;

  const categoryImages = useMemo(
    () =>
      PRESET_IMAGES.filter((image) => image.category === values.category),
    [values.category],
  );

  useEffect(() => {
    const currentCategory = values.category;
    const currentImage = values.imageUrl;
    const matching = PRESET_IMAGES.filter(
      (image) => image.category === currentCategory,
    );

    if (matching.length > 0 && !matching.some((image) => image.url === currentImage)) {
      const belongsToPreset = PRESET_IMAGES.some(
        (image) => image.url === currentImage,
      );
      if (belongsToPreset) {
        setValue("imageUrl", matching[0].url, { shouldValidate: false });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.category]);

  useEffect(() => {
    if (values.category) {
      setValue("weightKg", DEFAULT_WEIGHT_BY_CATEGORY[values.category], {
        shouldValidate: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.category]);

  function switchType(type: "B2B_SALE" | "DONATION") {
    setValue("type", type);
    setServerError(null);
    if (type === "DONATION") {
      setValue("price", 0);
      setValue("originalPrice", 0);
      setValue("minOrder", 1);
      setValue("maxPerPerson", 2);
    } else {
      setValue("price", price > 0 ? price : 1.5);
      setValue("originalPrice", originalPrice > 0 ? originalPrice : 3);
      setValue("minOrder", numeric(values.minOrder) || 10);
    }
  }

  async function onSubmit(formValues: ListingFormValues) {
    setServerError(null);
    const result = await createListing(formValues);

    if (!result.ok) {
      setServerError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success(result.message ?? "Publicación creada");
    router.push("/dashboard?tab=publicaciones");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {/* Tipo de publicación */}
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  Paso 01
                </p>
                <h2 className="mt-1 text-lg font-semibold text-forest">
                  ¿Qué quieres hacer con tu excedente?
                </h2>
              </div>
              <Badge variant="outline">
                {isDonation ? "Modalidad donación" : "Modalidad B2B"}
              </Badge>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup">
              <button
                type="button"
                role="radio"
                aria-checked={!isDonation}
                onClick={() => switchType("B2B_SALE")}
                className={cn(
                  "relative rounded-2xl border p-4 text-left transition-all",
                  !isDonation
                    ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600/20"
                    : "border-stone-200 bg-white hover:border-emerald-200",
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-xl",
                      !isDonation
                        ? "bg-forest text-white"
                        : "bg-stone-100 text-stone-500",
                    )}
                  >
                    <ShoppingBag className="h-4 w-4" />
                  </span>
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full border",
                      !isDonation
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-stone-300 bg-white text-transparent",
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-forest">
                  Vender excedente B2B
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                  Recupera parte del valor con un precio de liquidación y un
                  pedido mínimo.
                </p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isDonation}
                onClick={() => switchType("DONATION")}
                className={cn(
                  "relative rounded-2xl border p-4 text-left transition-all",
                  isDonation
                    ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600/20"
                    : "border-stone-200 bg-white hover:border-emerald-200",
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-xl",
                      isDonation
                        ? "bg-emerald-600 text-white"
                        : "bg-stone-100 text-stone-500",
                    )}
                  >
                    <HeartHandshake className="h-4 w-4" />
                  </span>
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full border",
                      isDonation
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-stone-300 bg-white text-transparent",
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-forest">
                  Donar a la comunidad
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                  Dale una segunda vida gratuita y genera un impacto social
                  medible.
                </p>
              </button>
            </div>
            <input type="hidden" {...register("type")} />
          </section>

          {/* Información */}
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Tag className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  Paso 02
                </p>
                <h2 className="text-base font-semibold text-forest">
                  Información de la publicación
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder={
                    isDonation
                      ? "Ej. Ropa de abrigo para familias"
                      : "Ej. Excedente de conservas gourmet"
                  }
                  className="mt-1.5"
                  aria-invalid={Boolean(errors.title)}
                />
                <FieldError message={errors.title?.message} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="category">Categoría</Label>
                  <div className="mt-1.5">
                    <Select id="category" {...register("category")}>
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <FieldError message={errors.category?.message} />
                </div>
                <div>
                  <Label htmlFor="unit">Unidad de medida</Label>
                  <div className="mt-1.5">
                    <Select id="unit" {...register("unit")}>
                      {UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <FieldError message={errors.unit?.message} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Descripción</Label>
                  <span
                    className={cn(
                      "text-[10px] tabular-nums",
                      (values.description?.length ?? 0) > 1200
                        ? "text-rose-500"
                        : "text-stone-400",
                    )}
                  >
                    {values.description?.length ?? 0}/1200
                  </span>
                </div>
                <Textarea
                  id="description"
                  {...register("description")}
                  rows={5}
                  placeholder={
                    isDonation
                      ? "Describe el estado, el contenido y el motivo de la donación. Ayuda a las personas a saber qué esperar."
                      : "Describe el estado del lote, la procedencia, el embalaje y las condiciones de recogida."
                  }
                  className="mt-1.5"
                  aria-invalid={Boolean(errors.description)}
                />
                <FieldError message={errors.description?.message} />
              </div>

              {isDonation && (
                <div>
                  <Label
                    htmlFor="beneficiary"
                    className="flex items-center gap-1.5"
                  >
                    <HeartHandshake className="h-3.5 w-3.5 text-stone-400" />
                    Entidad beneficiaria{" "}
                    <span className="font-normal text-stone-400">
                      (opcional)
                    </span>
                  </Label>
                  <Input
                    id="beneficiary"
                    {...register("beneficiary")}
                    placeholder="Ej. Fundación Banco de Alimentos, Residencia Los Olivos…"
                    className="mt-1.5"
                    aria-invalid={Boolean(errors.beneficiary)}
                  />
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-stone-400">
                    Indica la fundación, residencia de mayores, comedor social u
                    otra entidad a la que se dirige la donación.
                  </p>
                  <FieldError message={errors.beneficiary?.message} />
                </div>
              )}

              <div>
                <Label className="flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5 text-stone-400" /> Imagen de
                  portada
                </Label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {categoryImages.map((image) => (
                    <button
                      key={image.url}
                      type="button"
                      onClick={() =>
                        setValue("imageUrl", image.url, {
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        "group relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition",
                        values.imageUrl === image.url
                          ? "border-emerald-600 ring-2 ring-emerald-600/15"
                          : "border-transparent hover:border-emerald-200",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.url}
                        alt={image.label}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pb-1 pt-3 text-left text-[8px] font-semibold text-white">
                        {image.label}
                      </span>
                      {values.imageUrl === image.url && (
                        <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-emerald-600 text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-stone-200 bg-stone-50 text-stone-400">
                    <ImagePlus className="h-4 w-4" />
                  </div>
                  <Input
                    {...register("imageUrl")}
                    placeholder="O pega una URL de imagen (Unsplash, CDN…)"
                    className="h-9 text-[11px]"
                    aria-invalid={Boolean(errors.imageUrl)}
                  />
                </div>
                <FieldError message={errors.imageUrl?.message} />
              </div>
            </div>
          </section>

          {/* Inventario y condiciones */}
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <PackageOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  Paso 03
                </p>
                <h2 className="text-base font-semibold text-forest">
                  Inventario y condiciones
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="quantity">Cantidad disponible</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  {...register("quantity", { valueAsNumber: true })}
                  className="mt-1.5 tabular-nums"
                  aria-invalid={Boolean(errors.quantity)}
                />
                <FieldError message={errors.quantity?.message} />
              </div>
              <div>
                <Label htmlFor="weightKg">Peso por unidad (kg)</Label>
                <Input
                  id="weightKg"
                  type="number"
                  step="0.01"
                  min={0.01}
                  {...register("weightKg", { valueAsNumber: true })}
                  className="mt-1.5 tabular-nums"
                  aria-invalid={Boolean(errors.weightKg)}
                />
                <FieldError message={errors.weightKg?.message} />
                <p className="mt-1 text-[10px] text-stone-400">
                  Para calcular el impacto evitado.
                </p>
              </div>
              {isDonation ? (
                <div>
                  <Label htmlFor="maxPerPerson">Máximo por persona</Label>
                  <Input
                    id="maxPerPerson"
                    type="number"
                    min={1}
                    max={10}
                    {...register("maxPerPerson", { valueAsNumber: true })}
                    className="mt-1.5 tabular-nums"
                    aria-invalid={Boolean(errors.maxPerPerson)}
                  />
                  <FieldError message={errors.maxPerPerson?.message} />
                  <p className="mt-1 text-[10px] text-stone-400">
                    Recomendado: 2 uds. para reparto justo.
                  </p>
                </div>
              ) : (
                <div>
                  <Label htmlFor="minOrder">Pedido mínimo</Label>
                  <Input
                    id="minOrder"
                    type="number"
                    min={1}
                    {...register("minOrder", { valueAsNumber: true })}
                    className="mt-1.5 tabular-nums"
                    aria-invalid={Boolean(errors.minOrder)}
                  />
                  <FieldError message={errors.minOrder?.message} />
                </div>
              )}
            </div>

            {isDonation ? (
              <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3">
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-emerald-900/75">
                  <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  Las donaciones se publican siempre a coste 0 RD$. Cada persona
                  podrá reservar hasta {numeric(values.maxPerPerson) || 2}{" "}
                  {values.unit} y recibirá un ticket QR para la recogida.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="price">Precio de liquidación (RD$)</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min={0}
                      {...register("price", { valueAsNumber: true })}
                      className="tabular-nums"
                      aria-invalid={Boolean(errors.price)}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                      RD$ / {values.unit}
                    </span>
                  </div>
                  <FieldError message={errors.price?.message} />
                </div>
                <div>
                  <Label htmlFor="originalPrice">
                    Precio original (opcional)
                  </Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="originalPrice"
                      type="number"
                      step="0.01"
                      min={0}
                      {...register("originalPrice", {
                        setValueAs: (value) =>
                          value === "" ? undefined : Number(value),
                      })}
                      className="tabular-nums"
                      aria-invalid={Boolean(errors.originalPrice)}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                      RD$ / {values.unit}
                    </span>
                  </div>
                  <FieldError message={errors.originalPrice?.message} />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-3">
                  <div className="flex items-center gap-2 text-[11px] text-stone-500">
                    <TrendingDown className="h-4 w-4 text-emerald-600" />
                    {discount > 0 ? (
                      <span>
                        Descuento del{" "}
                        <strong className="text-emerald-700">{discount}%</strong>{" "}
                        sobre el precio original
                      </span>
                    ) : (
                      <span>
                        Añade un precio original para mostrar el ahorro
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold tabular-nums text-forest">
                    Valor del lote:{" "}
                    {formatCurrency(totalValue, { decimals: 2 })}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Recogida */}
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Store className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  Paso 04
                </p>
                <h2 className="text-base font-semibold text-forest">
                  Recogida y disponibilidad
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="pickupAddress">Dirección de recogida</Label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <Input
                    id="pickupAddress"
                    {...register("pickupAddress")}
                    placeholder="Calle, número, nave o punto de encuentro"
                    className="pl-10"
                    aria-invalid={Boolean(errors.pickupAddress)}
                  />
                </div>
                <FieldError message={errors.pickupAddress?.message} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="location">Provincia</Label>
                  <div className="mt-1.5">
                    <Select id="location" {...register("location")}>
                      {PROVINCES.map((province) => (
                        <option key={province} value={province}>
                          {province}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <FieldError message={errors.location?.message} />
                </div>
                <div>
                  <Label htmlFor="pickupWindow">Horario de recogida</Label>
                  <div className="relative mt-1.5">
                    <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <Input
                      id="pickupWindow"
                      {...register("pickupWindow")}
                      placeholder="Lun–Vie · 09:00–17:00"
                      className="pl-10"
                      aria-invalid={Boolean(errors.pickupWindow)}
                    />
                  </div>
                  <FieldError message={errors.pickupWindow?.message} />
                </div>
              </div>

              <div className="sm:max-w-xs">
                <Label htmlFor="expiresAt">
                  {isDonation
                    ? "Fecha límite de la donación"
                    : "Disponible hasta"}
                </Label>
                <div className="relative mt-1.5">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <Input
                    id="expiresAt"
                    type="date"
                    {...register("expiresAt")}
                    className="pl-10"
                    aria-invalid={Boolean(errors.expiresAt)}
                  />
                </div>
                <FieldError message={errors.expiresAt?.message} />
                <p className="mt-1 text-[10px] text-stone-400">
                  Los lotes próximos a caducar se destacan con avisos.
                </p>
              </div>
            </div>
          </section>

          {serverError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {serverError}
            </div>
          )}

          <div className="flex flex-col-reverse items-stretch gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[10.5px] text-stone-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Podrás pausar o editar el stock desde tu panel.
            </p>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="shrink-0"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isDonation ? (
                <HeartHandshake className="h-4 w-4" />
              ) : (
                <ShoppingBag className="h-4 w-4" />
              )}
              {isSubmitting
                ? "Publicando…"
                : isDonation
                  ? "Publicar donación"
                  : "Publicar lote B2B"}
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
              Vista previa en vivo
            </p>
            <Badge variant="outline">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> En
              directo
            </Badge>
          </div>

          <div className="overflow-hidden rounded-[20px] border border-stone-200/80 bg-white shadow-sm">
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
              {values.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={values.imageUrl}
                  alt="Vista previa de la publicación"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-stone-300">
                  <Camera className="h-8 w-8" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/50 via-transparent to-transparent" />
              <div className="absolute left-3 top-3">
                <Badge variant={isDonation ? "donation" : "b2b"}>
                  {isDonation ? (
                    <>
                      <Gift className="h-3 w-3" /> Donación gratuita
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3 w-3" /> Lote B2B
                    </>
                  )}
                </Badge>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[10px] font-medium text-white/85">
                <MapPin className="h-3 w-3" />
                {values.location || "Provincia"}
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                <CategoryIcon
                  category={values.category || "Alimentos"}
                  className="h-3 w-3"
                />
                {values.category || "Categoría"}
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-forest">
                {values.title || "Título de tu publicación"}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <Avatar
                  src={user.avatar}
                  name={user.companyName ?? user.name}
                  className="h-5 w-5 text-[8px]"
                />
                <p className="truncate text-[10px] text-stone-500">
                  {user.companyName ?? user.name}
                </p>
                <Badge
                  variant="outline"
                  className="ml-auto px-1.5 py-0.5 text-[8px]"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />
                  Verificada
                </Badge>
              </div>

              <div className="mt-3 flex items-end justify-between">
                {isDonation ? (
                  <p className="text-xl font-extrabold text-emerald-600">
                    Gratis
                  </p>
                ) : (
                  <div>
                    <p className="text-xl font-extrabold tabular-nums text-forest">
                      {formatCurrency(price, { decimals: 2 })}
                      <span className="text-[9px] font-normal text-stone-400">
                        {" "}
                        / {values.unit}
                      </span>
                    </p>
                    {discount > 0 && (
                      <p className="text-[9px] font-semibold text-emerald-700">
                        -{discount}% · antes{" "}
                        {formatCurrency(originalPrice, { decimals: 2 })}
                      </p>
                    )}
                  </div>
                )}
                <p className="text-right text-[9px] text-stone-400">
                  {isDonation
                    ? `Máx. ${numeric(values.maxPerPerson) || 2} / persona`
                    : `Mín. ${numeric(values.minOrder) || 1}`}
                  <br />
                  {numeric(values.quantity) || 0} disp.
                </p>
              </div>

              <div className="mt-3">
                <Progress value={100} />
              </div>
              <div className="mt-2 flex items-center gap-1 text-[9px] text-stone-400">
                <Clock3 className="h-2.5 w-2.5" />
                {values.pickupWindow || "Horario de recogida"}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
              <Leaf className="h-3 w-3" /> Impacto estimado
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xl font-extrabold tabular-nums text-forest">
                  {formatNumber(totalWeight, 1)} kg
                </p>
                <p className="text-[9px] text-stone-500">residuo evitado</p>
              </div>
              <div>
                <p className="text-xl font-extrabold tabular-nums text-forest">
                  {formatNumber(co2, 0)} kg
                </p>
                <p className="text-[9px] text-stone-500">CO₂ evitado</p>
              </div>
            </div>
            <p className="mt-2 text-[9.5px] leading-relaxed text-stone-500">
              Cálculo estimado sobre {formatNumber(numeric(values.quantity) || 0)} {values.unit} ×{" "}
              {formatNumber(numeric(values.weightKg) || 0, 2)} kg.
            </p>
          </div>

          <div className="mt-4 rounded-2xl bg-forest p-4 text-white">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200">
              <Recycle className="h-3 w-3" /> Publica mejor
            </p>
            <ul className="mt-2.5 space-y-2 text-[10.5px] leading-relaxed text-emerald-50/70">
              <li className="flex gap-1.5">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300" />
                Los lotes con imagen y descripción detallada reciben 3× más
                solicitudes.
              </li>
              <li className="flex gap-1.5">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300" />
                Define un pedido mínimo realista para atraer más empresas.
              </li>
              <li className="flex gap-1.5">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300" />
                En donaciones, limita a 2 unidades por persona para un reparto
                justo.
              </li>
            </ul>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-stone-200/80 bg-white px-3.5 py-2.5 text-[10px] text-stone-500">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            Publicas como {user.companyName ?? user.name} · empresa verificada
          </div>
        </div>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1 flex items-center gap-1 text-[10.5px] text-rose-600">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  );
}
