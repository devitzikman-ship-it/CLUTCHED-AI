-- Auto top-up: charge saved payment method when credits run low
-- Run: supabase db push

-- 1. Add columns to profiles for auto top-up state
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS auto_topup_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS auto_topup_pack text NOT NULL DEFAULT 'starter',
  ADD COLUMN IF NOT EXISTS auto_topup_threshold integer NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS auto_topup_locked_until timestamptz;

-- 2. Atomically lock auto top-up to prevent double-charging.
--    Returns true if lock acquired, NULL otherwise.
CREATE OR REPLACE FUNCTION public.try_lock_topup(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.profiles
  SET auto_topup_locked_until = now() + interval '5 minutes'
  WHERE id = p_user_id
    AND auto_topup_enabled = true
    AND credits < auto_topup_threshold
    AND (auto_topup_locked_until IS NULL OR auto_topup_locked_until < now())
  RETURNING true;
$$;

GRANT EXECUTE ON FUNCTION public.try_lock_topup(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.try_lock_topup(uuid) TO service_role;

-- 3. Release the lock after a successful or failed top-up
CREATE OR REPLACE FUNCTION public.release_topup_lock(p_user_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.profiles
  SET auto_topup_locked_until = NULL
  WHERE id = p_user_id;
$$;

GRANT EXECUTE ON FUNCTION public.release_topup_lock(uuid) TO service_role;

-- 4. Update auto top-up settings
CREATE OR REPLACE FUNCTION public.set_auto_topup(
  p_user_id uuid,
  p_enabled boolean,
  p_pack text DEFAULT 'starter',
  p_threshold integer DEFAULT 10
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.profiles
  SET auto_topup_enabled = p_enabled,
      auto_topup_pack = p_pack,
      auto_topup_threshold = p_threshold
  WHERE id = p_user_id;
$$;

GRANT EXECUTE ON FUNCTION public.set_auto_topup(uuid, boolean, text, integer) TO authenticated;

-- 5. Read auto top-up settings (for the client)
CREATE OR REPLACE FUNCTION public.get_auto_topup(p_user_id uuid)
RETURNS TABLE(enabled boolean, pack text, threshold integer, stripe_customer_id text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auto_topup_enabled, auto_topup_pack, auto_topup_threshold, stripe_customer_id
  FROM public.profiles
  WHERE id = p_user_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_auto_topup(uuid) TO authenticated;
