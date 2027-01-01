import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { isPoolClosed } from '@/lib/pool-utils'
import { getDemandStatsForPools } from '@/lib/demand'
import { GUIDES, getGuideUrl, passesQualityGate } from '@/lib/content/guides'

export const dynamic = 'force-dynamic'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://thegrowsetu.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/pools`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/how-it-works`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/faq`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/refund`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    ...GUIDES.filter(passesQualityGate).map((guide) => ({
      url: `${BASE_URL}${getGuideUrl(guide)}`,
      lastModified: new Date(guide.lastUpdatedIso),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]

  // Fetch dynamic pool routes from Supabase.
  // Include open active pools + closed pools that have real product_requests (> 0).
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { data: pools, error } = await supabase
      .from('pools')
      .select('id, created_at, status, deadline, products ( name )')

    if (!error && pools && pools.length > 0) {
      const openPools: typeof pools = []
      const closedPools: typeof pools = []

      for (const pool of pools) {
        if (isPoolClosed(pool)) {
          closedPools.push(pool)
        } else {
          openPools.push(pool)
        }
      }

      const activeRoutes: MetadataRoute.Sitemap = openPools.map((pool) => ({
        url: `${BASE_URL}/pool/${pool.id}`,
        lastModified: pool.created_at ? new Date(pool.created_at) : new Date(),
        changeFrequency: 'hourly' as const,
        priority: 0.8,
      }))

      let validatedClosedRoutes: MetadataRoute.Sitemap = []
      if (closedPools.length > 0) {
        const demandInput = closedPools.map((pool) => {
          const prod = Array.isArray(pool.products) ? pool.products[0] : pool.products
          return {
            id: pool.id,
            product_name: prod?.name ?? null,
          }
        })
        const demandStatsMap = await getDemandStatsForPools(demandInput, supabase)

        validatedClosedRoutes = closedPools
          .filter((pool) => (demandStatsMap[pool.id]?.requestCount ?? 0) > 0)
          .map((pool) => ({
            url: `${BASE_URL}/pool/${pool.id}`,
            lastModified: pool.created_at ? new Date(pool.created_at) : new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
          }))
      }

      return [...staticRoutes, ...activeRoutes, ...validatedClosedRoutes]
    }
  } catch {
    // Silently fall back to static routes — sitemap must never crash the build
  }

  return staticRoutes
}
