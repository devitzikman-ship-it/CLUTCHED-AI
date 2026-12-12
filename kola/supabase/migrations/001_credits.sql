-- Kola credit system schema
-- Run: supabase db push

create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    credits integer not null default 10,
    created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read own profile"
    on public.profiles for select
    using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, credits) values (new.id, 10);
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

create table public.usage_logs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles on delete cascade not null,
    tier text not null check (tier in ('fast', 'smart')),
    model text not null,
    input_tokens integer not null default 0,
    output_tokens integer not null default 0,
    credits_used integer not null,
    created_at timestamptz not null default now()
);

alter table public.usage_logs enable row level security;

create policy "Users read own logs"
    on public.usage_logs for select
    using (auth.uid() = user_id);

create table public.credit_purchases (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles on delete cascade not null,
    stripe_session_id text unique not null,
    credits integer not null,
    amount_cents integer not null,
    created_at timestamptz not null default now()
);

alter table public.credit_purchases enable row level security;

create policy "Users read own purchases"
    on public.credit_purchases for select
    using (auth.uid() = user_id);

create index idx_usage_user on public.usage_logs (user_id, created_at desc);
create index idx_purchases_user on public.credit_purchases (user_id, created_at desc);
