import type { Metadata } from 'next'
import { cache } from 'react'
import { getPoolById } from '@/lib/actions/pool'
import { isPoolClosed, toProductSlug } from '@/lib/pool-utils'
import { EMPTY_DEMAND_STATS } from '@/lib/demand'
import { notFound } from 'next/navigation'
import PoolDetailClient from './PoolDetailClient'
import { ProductSchema, DemandValidationSchema, BreadcrumbSchema } from '@/components/seo/structured-data'

const getCachedPoolById = cache(async (id: string) => getPoolById(id))

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://thegrowsetu.com'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const pool = await getCachedPoolById(id)

  if (!pool) {
    return { title: 'Pool Not Found' }
  }

  const product = pool.products
  const closed = isPoolClosed(pool)
  const demand = pool.demand_stats ?? EMPTY_DEMAND_STATS

  if (closed && demand.requestCount === 0) {
    const title = product ? `${product.name} — Pool Closed` : 'Pool Closed'
    const description = product
      ? `This buying pool for ${product.name} is closed. Request this product on TheGrowSetu to get notified when a new pool opens.`
      : 'This pool is closed. Request this product to get notified when a new pool opens.'

    return {
      title,
      description,
      robots: {
        index: false,
        follow: true,
      },
      alternates: {
        canonical: `${BASE_URL}/pool/${id}`,
      },
    }
  }

  if (closed && demand.requestCount > 0) {
    const founderWord = demand.requestCount === 1 ? 'Founder' : 'Founders'
    const title = product
      ? `${product.name} — ${demand.requestCount} ${founderWord} Pooling Demand`
      : `Demand Validation — ${demand.requestCount} ${founderWord} Requested`
    const description = product
      ? `${demand.requestCount} ${founderWord.toLowerCase()} requested ${demand.totalRequestedQuantity.toLocaleString()} units of ${product.name}. Add your request on TheGrowSetu to help unlock a new factory-direct pool.`
      : `${demand.requestCount} founders have requested this product on TheGrowSetu.`

    return {
      title,
      description,
      alternates: {
        canonical: `${BASE_URL}/pool/${id}`,
      },
      openGraph: {
        title,
        description,
        url: `${BASE_URL}/pool/${id}`,
        images: product?.base_image
          ? [{ url: product.base_image, alt: product.name }]
          : [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TheGrowSetu Demand Pool' }],
      },
    }
  }

  const progressPercentage = pool.target_quantity > 0
    ? Math.min(100, Math.round((pool.current_quantity / pool.target_quantity) * 100))
    : 0

  const tiers: Array<{ buyer_price: number; min_qty: number }> = pool.pool_tiers ?? []
  const prices = tiers.map((t) => t.buyer_price).filter((p) => p > 0)
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0

  const title = product
    ? `${product.name} Pool — ${progressPercentage}% Complete`
    : 'Pool Detail'

  const description = product
    ? `Pool demand with other buyers for ${product.name}. Pool: ${pool.current_quantity}/${pool.target_quantity} pcs. Price from ₹${minPrice}/piece.`
    : 'Join this buying pool on TheGrowSetu to get factory-level pricing.'

  return {
    title,
    description,
    alternates: {
      canonical: `${BASE_URL}/pool/${id}`,
    },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/pool/${id}`,
      images: product?.base_image
        ? [{ url: product.base_image, alt: product.name }]
        : [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TheGrowSetu Pool' }],
    },
  }
}

export default async function PoolDetailPage({ params }: PageProps) {
  const { id } = await params
  const pool = await getCachedPoolById(id)

  if (!pool) {
    notFound()
  }

  const product = pool.products
  const tiers: Array<{ buyer_price: number; min_qty: number; max_qty: number }> = pool.pool_tiers ?? []
  const closed = isPoolClosed(pool)
  const demand = pool.demand_stats ?? EMPTY_DEMAND_STATS
  const productSlug = toProductSlug(product?.name)
  const requestPath = productSlug ? `/request-product?product=${productSlug}` : '/request-product'
  const requestUrl = `${BASE_URL}${requestPath}`

  const breadcrumbItems = [
    { name: 'Home', url: BASE_URL },
    { name: 'Active Pools', url: `${BASE_URL}/pools` },
    { name: product?.name ?? 'Pool Detail', url: `${BASE_URL}/pool/${id}` },
  ]

  return (
    <>
      {product && !closed && (
        <ProductSchema product={product} pricingTiers={tiers} />
      )}
      {product && closed && demand.requestCount > 0 && (
        <>
          <ProductSchema
            product={product}
            pricingTiers={tiers}
            isClosed
            requestUrl={requestUrl}
            demandStats={demand}
          />
          <DemandValidationSchema
            productName={product.name}
            requestUrl={requestUrl}
            requestCount={demand.requestCount}
            totalRequestedQuantity={demand.totalRequestedQuantity}
            minTargetPrice={demand.minTargetPrice}
            maxTargetPrice={demand.maxTargetPrice}
          />
        </>
      )}
      <BreadcrumbSchema items={breadcrumbItems} />
      <PoolDetailClient pool={pool} />
    </>
  )
}
