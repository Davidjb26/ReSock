do $$ begin
  create type public."Role" as enum ('COMPANY', 'INDIVIDUAL');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public."ListingType" as enum ('B2B_SALE', 'DONATION');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public."ListingStatus" as enum ('ACTIVE', 'RESERVED', 'COMPLETED');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public."TransactionStatus" as enum ('PENDING', 'CONFIRMED', 'PICKED_UP', 'CANCELLED');
exception when duplicate_object then null; end $$;

alter table public."User" drop constraint if exists "User_role_check";
alter table public."Listing" drop constraint if exists "Listing_type_check";
alter table public."Listing" drop constraint if exists "Listing_status_check";
alter table public."Transaction" drop constraint if exists "Transaction_status_check";

alter table public."User" alter column role drop default;
alter table public."User" alter column role type public."Role" using role::text::public."Role";
alter table public."User" alter column role set default 'INDIVIDUAL'::public."Role";

alter table public."Listing" alter column type type public."ListingType" using type::text::public."ListingType";
alter table public."Listing" alter column status drop default;
alter table public."Listing" alter column status type public."ListingStatus" using status::text::public."ListingStatus";
alter table public."Listing" alter column status set default 'ACTIVE'::public."ListingStatus";

alter table public."Transaction" alter column status drop default;
alter table public."Transaction" alter column status type public."TransactionStatus" using status::text::public."TransactionStatus";
alter table public."Transaction" alter column status set default 'PENDING'::public."TransactionStatus";
