import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { logger } from './logger'
import { EMPTY_DEMAND_STATS, type PoolDemandStats } from './pool-utils'

export { EMPTY_DEMAND_STATS, type PoolDemandStats }

export interface DemandPoolInput {
  id: string
  product_name?: string | null
}

interface RawProductRequestRow {
  id: string
  pool_id?: string | null
  product_name: string
  quantity: number | string
  status?: string | null
  target_price?: number | string | null
}

function createServiceRoleClientIfConfigured(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

/** Aggregates non-rejected product requests matched by pool_id or unlinked product name. */
export function aggregateRequestsForPools(
  pools: DemandPoolInput[],
  requests: RawProductRequestRow[]
): Record<string, PoolDemandStats> {
  const result: Record<string, PoolDemandStats> = {}
  for (const pool of pools) {
    result[pool.id] = { ...EMPTY_DEMAND_STATS }
  }

  if (pools.length === 0 || requests.length === 0) {
    return result
  }

  const normalizedNameMap = new Map<string, string[]>()
  for (const pool of pools) {
    const key = pool.product_name?.trim().toLowerCase()
    if (!key) continue
    const list = normalizedNameMap.get(key) ?? []
    list.push(pool.id)
    normalizedNameMap.set(key, list)
  }

  const seenPerPool = new Map<string, Set<string>>()
  const ensurePoolSet = (poolId: string) => {
    let set = seenPerPool.get(poolId)
    if (!set) {
      set = new Set<string>()
      seenPerPool.set(poolId, set)
    }
    return set
  }

  const addRequestToPool = (poolId: string, req: RawProductRequestRow) => {
    const seen = ensurePoolSet(poolId)
    if (seen.has(req.id)) return
    seen.add(req.id)

    const stats = result[poolId]
    if (!stats) return

    stats.requestCount += 1
    const qty = Number(req.quantity)
    if (Number.isFinite(qty) && qty > 0) {
      stats.totalRequestedQuantity += Math.round(qty)
    }

    if (req.target_price !== null && req.target_price !== undefined && req.target_price !== '') {
      const price = Number(req.target_price)
      if (Number.isFinite(price) && price > 0) {
        stats.minTargetPrice =
          stats.minTargetPrice === null ? price : Math.min(stats.minTargetPrice, price)
        stats.maxTargetPrice =
          stats.maxTargetPrice === null ? price : Math.max(stats.maxTargetPrice, price)
      }
    }
  }

  for (const req of requests) {
    if (req.status === 'rejected') continue

    if (req.pool_id && result[req.pool_id]) {
      addRequestToPool(req.pool_id, req)
      continue
    }

    // Only fall back to name matching for requests not tied to another pool.
    if (!req.pool_id) {
      const reqName = req.product_name?.trim().toLowerCase()
      const matchedPoolIds = reqName ? normalizedNameMap.get(reqName) : undefined
      if (matchedPoolIds) {
        for (const poolId of matchedPoolIds) {
          addRequestToPool(poolId, req)
        }
      }
    }
  }

  return result
}

/**
 * Fetches aggregate demand counts & quantities for one or more pools.
 * Uses the privacy-preserving `get_pool_demand_stats` RPC first so public SSR/sitemap
 * reads work without leaking buyer PII, then falls back cleanly if un-migrated.
 */
export async function getDemandStatsForPools(
  pools: DemandPoolInput[],
  supabaseClient: SupabaseClient
): Promise<Record<string, PoolDemandStats>> {
  const emptyMap: Record<string, PoolDemandStats> = {}
  for (const pool of pools) {
    emptyMap[pool.id] = { ...EMPTY_DEMAND_STATS }
  }
  if (pools.length === 0) return emptyMap

  const poolIds = pools.map((p) => p.id)

  try {
    const { data: rpcData, error: rpcError } = await supabaseClient.rpc(
      'get_pool_demand_stats',
      { target_pool_ids: poolIds }
    )

    if (!rpcError && Array.isArray(rpcData)) {
      for (const row of rpcData as Array<{
        pool_id: string
        request_count: number | string
        total_requested_quantity: number | string
        min_target_price: number | string | null
        max_target_price: number | string | null
      }>) {
        if (!row.pool_id || !emptyMap[row.pool_id]) continue
        const minPrice =
          row.min_target_price !== null && row.min_target_price !== undefined
            ? Number(row.min_target_price)
            : null
        const maxPrice =
          row.max_target_price !== null && row.max_target_price !== undefined
            ? Number(row.max_target_price)
            : null

        emptyMap[row.pool_id] = {
          requestCount: Number(row.request_count) || 0,
          totalRequestedQuantity: Number(row.total_requested_quantity) || 0,
          minTargetPrice: minPrice !== null && Number.isFinite(minPrice) && minPrice > 0 ? minPrice : null,
          maxTargetPrice: maxPrice !== null && Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : null,
        }
      }
      return emptyMap
    }

    // Fallback when RPC hasn't been deployed yet: try service-role client or current client
    const queryClient = createServiceRoleClientIfConfigured() || supabaseClient

    let reqRows: RawProductRequestRow[] = []
    const primaryRes = await queryClient
      .from('product_requests')
      .select('id, pool_id, product_name, quantity, status, target_price')
      .neq('status', 'rejected')

    if (!primaryRes.error && primaryRes.data) {
      reqRows = primaryRes.data as RawProductRequestRow[]
    } else if (primaryRes.error) {
      // Columns pool_id / target_price may not exist before SQL migration; retry base columns
      const legacyRes = await queryClient
        .from('product_requests')
        .select('id, product_name, quantity, status')
        .neq('status', 'rejected')
      if (!legacyRes.error && legacyRes.data) {
        reqRows = legacyRes.data as RawProductRequestRow[]
      }
    }

    return aggregateRequestsForPools(pools, reqRows)
  } catch (err) {
    logger.warn('Failed to load demand stats for pools', { error: String(err) })
    return emptyMap
  }
}
