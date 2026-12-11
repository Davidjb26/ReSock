alter table public."User" add column if not exists "authUserId" uuid unique;

-- Prisma Server Actions own all writes. RLS remains enabled and the Data API
-- is not exposed to the browser for these tables.
revoke all on table public."User", public."Listing", public."Transaction" from anon, authenticated;
