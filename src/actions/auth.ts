"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { DEMO_COMPANY_EMAIL, DEMO_INDIVIDUAL_EMAIL, DEMO_PASSWORD } from "@/lib/constants";
import { firstZodError, loginSchema, registrationSchema } from "@/lib/validations";

async function profileForAuthUser(authUser: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }) {
  const email = authUser.email?.toLowerCase();
  let profile = await prisma.user.findFirst({
    where: { OR: [{ authUserId: authUser.id }, ...(email ? [{ email }] : [])] },
  });
  if (profile && profile.authUserId !== authUser.id) {
    profile = await prisma.user.update({ where: { id: profile.id }, data: { authUserId: authUser.id } });
  }
  if (!profile && email) {
    profile = await prisma.user.create({
      data: {
        id: authUser.id,
        authUserId: authUser.id,
        email,
        name: typeof authUser.user_metadata?.name === "string" ? authUser.user_metadata.name : email.split("@")[0],
        role: authUser.user_metadata?.role === "COMPANY" ? "COMPANY" : "INDIVIDUAL",
        location: typeof authUser.user_metadata?.location === "string" ? authUser.user_metadata.location : "Distrito Nacional",
        companyName: typeof authUser.user_metadata?.companyName === "string" ? authUser.user_metadata.companyName : null,
        taxId: typeof authUser.user_metadata?.taxId === "string" ? authUser.user_metadata.taxId : null,
        phone: typeof authUser.user_metadata?.phone === "string" ? authUser.user_metadata.phone : null,
      },
    });
  }
  return profile;
}

export async function registerAccount(data: unknown) {
  const parsed = registrationSchema.safeParse(data);
  if (!parsed.success) return { ok: false as const, error: firstZodError(parsed.error) };
  const values = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email: values.email }, select: { authUserId: true } });
  if (existing?.authUserId) return { ok: false as const, error: "Ya existe una cuenta con este email. Inicia sesión o usa otro." };

  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: { data: { name: values.name, role: values.role, location: values.location, phone: values.phone || null, companyName: values.role === "COMPANY" ? values.companyName : null, taxId: values.role === "COMPANY" ? values.taxId : null } },
  });
  if (error || !authData.user) return { ok: false as const, error: error?.message ?? "No pudimos crear la cuenta." };
  const profile = await profileForAuthUser(authData.user);
  if (!profile) return { ok: false as const, error: "La cuenta se creó, pero no pudimos crear tu perfil." };
  revalidatePath("/", "layout");
  return { ok: true as const, name: profile.name, role: profile.role, needsEmailConfirmation: !authData.session };
}

export async function loginAccount(data: unknown) {
  const parsed = loginSchema.safeParse(data);
  if (!parsed.success) return { ok: false as const, error: firstZodError(parsed.error) };
  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !authData.user) return { ok: false as const, error: "Email o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo." };
  const profile = await profileForAuthUser(authData.user);
  if (!profile) return { ok: false as const, error: "Tu cuenta no tiene un perfil válido en ReStock." };
  revalidatePath("/", "layout");
  return { ok: true as const, name: profile.name, role: profile.role };
}

export async function loginDemoAccount(role: "COMPANY" | "INDIVIDUAL") {
  return loginAccount({ email: role === "COMPANY" ? DEMO_COMPANY_EMAIL : DEMO_INDIVIDUAL_EMAIL, password: DEMO_PASSWORD });
}

export async function logoutAccount() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
