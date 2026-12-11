-- Clutched AI database. Run this once in the Supabase SQL editor. Safe to run again.
-- Auth users live in Supabase's own auth.users table. Everything else is below.
-- The server writes with the service role key. Signed-in users can only read their own rows.

create extension if not exists "pgcrypto";

-- One row per person. Holds contact details, message consent and the Stripe customer id.
create table if not exists public.profiles (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  phone              text,
  email              text,
  sms_opt_in         boolean not null default false,
  email_opt_in       boolean not null default true,
  stripe_customer_id text unique,
  consented_at       timestamptz,
  created_at         timestamptz not null default now()
);
create index if not exists profiles_phone_idx on public.profiles (phone);

-- A license key. One purchase or subscription makes one row. Renewals extend expires_at.
create table if not exists public.licenses (
  id                       uuid primary key default gen_random_uuid(),
  key                      text not null unique,
  user_id                  uuid references auth.users (id) on delete set null,
  plan_id                  text not null check (plan_id in ('day', 'week', 'month', 'semester')),
  mode                     text not null check (mode in ('once', 'subscription')),
  status                   text not null default 'active' check (status in ('active', 'canceled', 'revoked')),
  starts_at                timestamptz not null default now(),
  expires_at               timestamptz not null,
  stripe_subscription_id   text unique,
  stripe_session_id        text unique,
  stripe_payment_intent_id text unique,
  created_at               timestamptz not null default now()
);
create index if not exists licenses_user_idx on public.licenses (user_id);
create index if not exists licenses_expires_idx on public.licenses (expires_at);

-- Macs that have activated a key. The app enforces two per key.
create table if not exists public.devices (
  id          uuid primary key default gen_random_uuid(),
  license_id  uuid not null references public.licenses (id) on delete cascade,
  fingerprint text not null,
  name        text not null,
  kind        text not null default 'laptop',
  last_seen   timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  unique (license_id, fingerprint)
);

-- Money in. One row per payment, including renewals.
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users (id) on delete set null,
  license_id        uuid references public.licenses (id) on delete set null,
  stripe_session_id text,
  stripe_invoice_id text unique,
  plan_id           text not null,
  mode              text not null,
  amount_cents      integer not null default 0,
  currency          text not null default 'usd',
  status            text not null default 'paid',
  created_at        timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id);

-- Stripe event ids we have already processed. This is what makes the webhook safe to retry.
create table if not exists public.stripe_events (
  id           text primary key,
  type         text not null,
  processed_at timestamptz not null default now()
);

-- Reminders already sent, so nobody is warned twice about the same license.
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  channel    text not null,
  kind       text not null,
  ref_id     text not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind, ref_id)
);

-- Row level security. The service role bypasses all of this.
alter table public.profiles       enable row level security;
alter table public.licenses       enable row level security;
alter table public.devices        enable row level security;
alter table public.orders         enable row level security;
alter table public.stripe_events  enable row level security;
alter table public.notifications  enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (user_id = auth.uid());

drop policy if exists "update own message prefs" on public.profiles;
create policy "update own message prefs" on public.profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Signed-in users may only change message preferences, never their Stripe id or contact details.
revoke update on public.profiles from authenticated;
grant update (sms_opt_in, email_opt_in) on public.profiles to authenticated;

drop policy if exists "read own licenses" on public.licenses;
create policy "read own licenses" on public.licenses for select to authenticated using (user_id = auth.uid());

drop policy if exists "read own devices" on public.devices;
create policy "read own devices" on public.devices for select to authenticated
  using (exists (select 1 from public.licenses l where l.id = devices.license_id and l.user_id = auth.uid()));

drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders for select to authenticated using (user_id = auth.uid());

-- Make a profile the moment someone signs up. Phone and email come from the auth user.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, phone, email)
  values (new.id, nullif(new.phone, ''), nullif(new.email, ''))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
