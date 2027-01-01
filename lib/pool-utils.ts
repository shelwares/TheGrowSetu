/** Shared client- and server-safe helpers for pool state, demand stats, and product slugs. */

export interface PoolDemandStats {
  requestCount: number
  totalRequestedQuantity: number
  minTargetPrice: number | null
  maxTargetPrice: number | null
}

export const EMPTY_DEMAND_STATS: PoolDemandStats = {
  requestCount: 0,
  totalRequestedQuantity: 0,
  minTargetPrice: null,
  maxTargetPrice: null,
}

/** Returns true if a pool is no longer active or its deadline has passed. */
export function isPoolClosed(
  pool: { status?: string | null; deadline?: string | null } | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!pool) return true
  if (pool.status && pool.status !== 'active') return true
  if (pool.deadline) {
    const deadlineMs = new Date(pool.deadline).getTime()
    if (!Number.isNaN(deadlineMs) && deadlineMs <= nowMs) {
      return true
    }
  }
  return false
}

/** Converts a product name into a clean lowercase URL slug for query links. */
export function toProductSlug(name: string | null | undefined): string {
  if (!name) return ''
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
