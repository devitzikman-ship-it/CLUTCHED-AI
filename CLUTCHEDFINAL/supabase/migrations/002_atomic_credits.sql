-- Atomic credit operations & security hardening
-- Run: supabase db push

-- 1. Add CHECK constraint so credits can never go negative
alter table public.profiles
  add constraint credits_non_negative check (credits >= 0);

-- 2. Atomic deduct: returns new balance or NULL if insufficient
create or replace function public.deduct_credits(p_user_id uuid, p_amount int)
returns int
language sql
security definer
set search_path = ''
as $$
  update public.profiles
     set credits = credits - p_amount
   where id = p_user_id
     and credits >= p_amount
  returning credits;
$$;

-- 3. Atomic add: returns new balance
create or replace function public.add_credits(p_user_id uuid, p_amount int)
returns int
language sql
security definer
set search_path = ''
as $$
  update public.profiles
     set credits = credits + p_amount
   where id = p_user_id
  returning credits;
$$;

-- 4. Harden the existing handle_new_user trigger function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, credits) values (new.id, 10);
  return new;
end;
$$;

-- 5. Grant execute to authenticated users
grant execute on function public.deduct_credits(uuid, int) to authenticated;
grant execute on function public.add_credits(uuid, int) to authenticated;
