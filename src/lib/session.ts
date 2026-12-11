import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import {
  DEMO_COMPANY_EMAIL,
  DEMO_INDIVIDUAL_EMAIL,
} from "@/lib/constants";

export async function getSessionUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const profile = await prisma.user.findFirst({
    where: { OR: [{ authUserId: data.user.id }, { email: data.user.email ?? "" }] },
  });
  if (!profile) return null;
  if (profile.authUserId !== data.user.id) {
    return prisma.user.update({ where: { id: profile.id }, data: { authUserId: data.user.id } });
  }
  return profile;
}

export async function getCurrentUser(): Promise<User> {
  const sessionUser = await getSessionUser();
  if (sessionUser) return sessionUser;

  const demoUser = await prisma.user.findUnique({
    where: { email: DEMO_COMPANY_EMAIL },
  });

  if (!demoUser) {
    throw new Error(
      "No hay usuarios en la base de datos. Ejecuta `npm run db:seed` para cargar los datos de demostración.",
    );
  }

  return demoUser;
}

export async function requireAuthenticatedUser(): Promise<User> {
  const sessionUser = await getSessionUser();
  if (sessionUser) return sessionUser;
  throw new Error("Necesitas iniciar sesión para realizar esta acción.");
}

/**
 * Usuario actual + si está usando la cuenta demo (sin sesión real).
 * La cuenta demo de empresa es la que se muestra por defecto en la app.
 */
export async function getAuthState(): Promise<{ user: User; isDemo: boolean }> {
  const sessionUser = await getSessionUser();
  if (sessionUser) return { user: sessionUser, isDemo: false };

  const demoUser = await prisma.user.findUnique({
    where: { email: DEMO_COMPANY_EMAIL },
  });

  if (!demoUser) {
    throw new Error(
      "No hay usuarios en la base de datos. Ejecuta `npm run db:seed` para cargar los datos de demostración.",
    );
  }

  return { user: demoUser, isDemo: true };
}

export async function getDemoAccounts() {
  const [company, individual] = await Promise.all([
    prisma.user.findUnique({ where: { email: DEMO_COMPANY_EMAIL } }),
    prisma.user.findUnique({ where: { email: DEMO_INDIVIDUAL_EMAIL } }),
  ]);

  return { company, individual };
}
