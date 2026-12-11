const hits = new Map<string, number[]>()

/**
 * Sliding window limiter. In memory, so it is per server instance. That is enough to slow down
 * key guessing and API abuse. Swap for Upstash or Redis if you need a hard global limit.
 * Pass `peek` to check without counting a hit.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
  peek = false,
): { ok: boolean; retryAfter: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return { ok: false, retryAfter: Math.ceil(((recent[0] ?? now) + windowMs - now) / 1000) }
  }
  if (!peek) recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
  return { ok: true, retryAfter: 0 }
}

export function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}
