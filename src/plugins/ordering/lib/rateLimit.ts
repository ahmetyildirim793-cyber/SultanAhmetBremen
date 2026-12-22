/**
 * Minimal in-memory sliding-window rate limiter (single container).
 * Good enough against accidental double submits and simple abuse.
 */
const buckets = new Map<string, number[]>()

/**
 * Returns false when `key` already has `max` hits inside the window.
 * With `consume: false` it only checks (use `hit()` later, e.g. after success).
 */
export function rateLimit(key: string, max: number, windowMs: number, now = Date.now(), consume = true): boolean {
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs)
  if (hits.length >= max) {
    buckets.set(key, hits)
    return false
  }
  if (consume) hits.push(now)
  buckets.set(key, hits)
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k)
  }
  return true
}

export function clientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    'unknown'
  )
}

export function hit(key: string, now = Date.now()) {
  buckets.set(key, [...(buckets.get(key) || []), now])
}
