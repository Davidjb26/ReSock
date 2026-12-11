-- ReStock schema for a Supabase Postgres project.
-- The application currently keeps its own session cookie, so password_hash is
-- intentionally retained until Supabase Auth is enabled in the deployment.

create table if not exists public."User" (
  id text primary key,
  name text not null,
  email text not null unique,
  "authUserId" uuid unique,
  "passwordHash" text,
  role text not null default 'INDIVIDUAL' check (role in ('COMPANY', 'INDIVIDUAL')),
  "companyName" text,
  "taxId" text,
  location text not null default 'Distrito Nacional',
  avatar text,
  phone text,
  bio text,
  "createdAt" timestamptz not null default now()
);

create table if not exists public."Listing" (
  id text primary key,
  title text not null,
  description text not null,
  beneficiary text,
  category text not null,
  type text not null check (type in ('B2B_SALE', 'DONATION')),
  price double precision not null default 0,
  "originalPrice" double precision,
  quantity integer not null check (quantity >= 0),
  "initialQuantity" integer not null check ("initialQuantity" > 0),
  unit text not null,
  "minOrder" integer not null default 1 check ("minOrder" > 0),
  "maxPerPerson" integer,
  "pickupAddress" text not null,
  "pickupWindow" text not null,
  location text not null,
  "expiresAt" timestamptz,
  "imageUrl" text not null,
  "weightKg" double precision not null default 1,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'RESERVED', 'COMPLETED')),
  "sellerId" text not null references public."User"(id) on delete cascade,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public."Transaction" (
  id text primary key,
  "listingId" text not null references public."Listing"(id) on delete cascade,
  "buyerId" text not null references public."User"(id) on delete cascade,
  "sellerId" text not null references public."User"(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  "totalAmount" double precision not null default 0,
  "pickupCode" text not null unique,
  status text not null default 'PENDING' check (status in ('PENDING', 'CONFIRMED', 'PICKED_UP', 'CANCELLED')),
  note text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create index if not exists "Listing_type_status_idx" on public."Listing" (type, status);
create index if not exists "Listing_category_idx" on public."Listing" (category);
create index if not exists "Listing_sellerId_idx" on public."Listing" ("sellerId");
create index if not exists "Transaction_buyerId_idx" on public."Transaction" ("buyerId");
create index if not exists "Transaction_sellerId_idx" on public."Transaction" ("sellerId");
create index if not exists "Transaction_status_idx" on public."Transaction" (status);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new."updatedAt" = now();
  return new;
end;
$$;

drop trigger if exists "Listing_set_updated_at" on public."Listing";
create trigger "Listing_set_updated_at" before update on public."Listing"
for each row execute function public.set_updated_at();

drop trigger if exists "Transaction_set_updated_at" on public."Transaction";
create trigger "Transaction_set_updated_at" before update on public."Transaction"
for each row execute function public.set_updated_at();

alter table public."User" enable row level security;
alter table public."Listing" enable row level security;
alter table public."Transaction" enable row level security;

-- Server Actions use the Prisma connection, so the browser never receives
-- access to these tables. Policies are deny-by-default for the Data API.
revoke all on table public."User", public."Listing", public."Transaction" from anon, authenticated;
