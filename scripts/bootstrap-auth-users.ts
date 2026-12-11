import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";
import { DEMO_COMPANY_EMAIL, DEMO_INDIVIDUAL_EMAIL, DEMO_PASSWORD } from "../src/lib/constants";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) throw new Error("Define NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");

const auth = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
const prisma = new PrismaClient();

async function main() {
  const users = [
    { email: DEMO_COMPANY_EMAIL, name: "Marta Ruiz", role: "COMPANY" as const },
    { email: DEMO_INDIVIDUAL_EMAIL, name: "Lucía Gómez", role: "INDIVIDUAL" as const },
  ];

  for (const profile of users) {
    const { data: existing } = await auth.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const found = existing.users.find((user) => user.email?.toLowerCase() === profile.email);
    const result = found
      ? { data: { user: found }, error: null }
      : await auth.auth.admin.createUser({ email: profile.email, password: DEMO_PASSWORD, email_confirm: true, user_metadata: { name: profile.name, role: profile.role, location: "Distrito Nacional" } });
    if (result.error || !result.data.user) throw result.error ?? new Error(`No se pudo crear ${profile.email}`);

    await prisma.user.update({ where: { email: profile.email }, data: { authUserId: result.data.user.id } });
    console.log(`Auth listo: ${profile.email}`);
  }
}

main().finally(() => prisma.$disconnect());
