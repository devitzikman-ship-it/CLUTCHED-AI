import { requireEntitlement } from '@/lib/server/gateway'
import { guard, json } from '@/lib/server/session'
import { getStore } from '@/lib/server/store-supabase'

export const dynamic = 'force-dynamic'

/**
 * The template for every server-side feature. Copy this folder, rename it, and do the real work
 * after the gate. Keep provider API keys in environment variables and call the provider from here.
 * The desktop app sends its token and nothing else secret.
 */
export function POST(request: Request) {
  return guard(async () => {
    const gate = await requireEntitlement(request, getStore())
    if (!gate.ok) return gate.response
    return json({ ok: true, plan: gate.claims.plan, expiresAt: gate.license.expiresAt })
  })
}
