/**
 * SEO Structured Data Components
 * Renders JSON-LD schema.org structured data for rich search results.
 * All components are server-renderable (no 'use client' needed).
 */

// ---------------------------------------------------------------------------
// Organization + WebSite Schema
// ---------------------------------------------------------------------------
export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://thegrowsetu.com/#organization',
        name: 'TheGrowSetu',
        url: 'https://thegrowsetu.com',
        logo: 'https://thegrowsetu.com/icon',
        description: 'B2B demand aggregation platform for pooled purchasing',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'support@thegrowsetu.com',
          contactType: 'Customer Support',
          areaServed: 'IN',
          availableLanguage: ['en', 'hi'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://thegrowsetu.com/#website',
        url: 'https://thegrowsetu.com',
        name: 'TheGrowSetu',
        publisher: { '@id': 'https://thegrowsetu.com/#organization' },
        inLanguage: 'en-IN',
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ---------------------------------------------------------------------------
// Product Schema — for pool detail pages
// ---------------------------------------------------------------------------
interface PricingTier {
  buyer_price: number
  min_qty: number
  max_qty: number
}

interface ProductSchemaProps {
  product: {
    name: string
    description?: string | null
    base_image?: string | null
  }
  pricingTiers: PricingTier[]
  isClosed?: boolean
  requestUrl?: string
  demandStats?: {
    requestCount: number
    totalRequestedQuantity: number
    minTargetPrice: number | null
    maxTargetPrice: number | null
  }
}

export function ProductSchema({
  product,
  pricingTiers,
  isClosed = false,
  requestUrl,
  demandStats,
}: ProductSchemaProps) {
  const prices = pricingTiers.map((t) => t.buyer_price).filter((p) => p > 0)
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0
  const highPrice = prices.length > 0 ? Math.max(...prices) : 0

  const effectiveLowPrice =
    demandStats?.minTargetPrice && demandStats.minTargetPrice > 0
      ? demandStats.minTargetPrice
      : lowPrice > 0
        ? lowPrice
        : undefined

  const offers = isClosed && requestUrl
    ? {
      '@type': 'Offer',
      url: requestUrl,
      priceCurrency: 'INR',
      ...(effectiveLowPrice !== undefined ? { price: effectiveLowPrice } : {}),
      availability: 'https://schema.org/OutOfStock',
    }
    : {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice,
      highPrice,
      offerCount: pricingTiers.length,
      availability: 'https://schema.org/InStock',
    }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: product.base_image ?? undefined,
    brand: {
      '@type': 'Brand',
      name: 'TheGrowSetu',
    },
    offers,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ---------------------------------------------------------------------------
// Demand Validation ItemList Schema — for closed pools with real demand
// ---------------------------------------------------------------------------
interface DemandValidationSchemaProps {
  productName: string
  requestUrl: string
  requestCount: number
  totalRequestedQuantity: number
  minTargetPrice?: number | null
  maxTargetPrice?: number | null
}

export function DemandValidationSchema({
  productName,
  requestUrl,
  requestCount,
  totalRequestedQuantity,
  minTargetPrice,
  maxTargetPrice,
}: DemandValidationSchemaProps) {
  const items: Array<{ '@type': string; position: number; name: string; url: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: `${requestCount} founders requesting ${productName}`,
      url: requestUrl,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: `${totalRequestedQuantity.toLocaleString()} total units demanded`,
      url: requestUrl,
    },
  ]

  if (minTargetPrice && minTargetPrice > 0) {
    const priceLabel =
      maxTargetPrice && maxTargetPrice > minTargetPrice
        ? `₹${minTargetPrice.toLocaleString()}–₹${maxTargetPrice.toLocaleString()} target price range`
        : `₹${minTargetPrice.toLocaleString()} target unit price`
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: priceLabel,
      url: requestUrl,
    })
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Demand Validation Signals for ${productName}`,
    numberOfItems: items.length,
    itemListElement: items,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ---------------------------------------------------------------------------
// FAQ Schema — for FAQ page
// ---------------------------------------------------------------------------
interface FAQ {
  question: string
  answer: string
}

interface FAQSchemaProps {
  faqs: FAQ[]
}

export function FAQSchema({ faqs }: FAQSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ---------------------------------------------------------------------------
// Breadcrumb Schema — for pool detail pages
// ---------------------------------------------------------------------------
interface BreadcrumbItem {
  name: string
  url: string
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[]
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ---------------------------------------------------------------------------
// Article Schema — for guides and comparison pages
// ---------------------------------------------------------------------------
interface ArticleSchemaProps {
  headline: string
  description: string
  url: string
  datePublished: string
  dateModified: string
  authorName?: string
}

export function ArticleSchema({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  authorName = 'Team TheGrowSetu',
}: ArticleSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    author: {
      '@type': 'Organization',
      name: authorName,
      url: 'https://thegrowsetu.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'TheGrowSetu',
      url: 'https://thegrowsetu.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://thegrowsetu.com/icon',
      },
    },
    datePublished,
    dateModified,
    inLanguage: 'en-IN',
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
