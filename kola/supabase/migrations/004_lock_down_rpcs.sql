-- Lock down credit and auto top-up RPCs.
-- These SECURITY DEFINER functions take a caller-supplied user id and do no ownership check,
-- so any client holding the public anon key could call them (add_credits = free credits).
-- Every legitimate caller (edge functions, Next.js server routes) uses the service role.

REVOKE ALL ON FUNCTION public.deduct_credits(uuid, int) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.add_credits(uuid, int) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.try_lock_topup(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_topup_lock(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_auto_topup(uuid, boolean, text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_auto_topup(uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.deduct_credits(uuid, int) TO service_role;
GRANT EXECUTE ON FUNCTION public.add_credits(uuid, int) TO service_role;
GRANT EXECUTE ON FUNCTION public.try_lock_topup(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_topup_lock(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_auto_topup(uuid, boolean, text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_auto_topup(uuid) TO service_role;
