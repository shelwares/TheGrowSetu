import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GUIDES, getGuideBySlug } from '@/lib/content/guides'
import { GuideArticleView } from '@/components/guides/GuideArticleView'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://thegrowsetu.com'

export function generateStaticParams() {
  return GUIDES.filter((g) => g.routeType === 'compare').map((g) => ({
    slug: g.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuideBySlug(slug, 'compare')

  if (!guide) {
    return {}
  }

  const canonical = `${BASE_URL}/compare/${guide.slug}`

  return {
    title: guide.title,
    description: guide.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'article',
      locale: 'en_IN',
      url: canonical,
      siteName: 'TheGrowSetu',
      title: guide.title,
      description: guide.description,
      publishedTime: guide.lastUpdatedIso,
      modifiedTime: guide.lastUpdatedIso,
      authors: [guide.author],
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
      images: ['/og-image.png'],
    },
  }
}

export default async function CompareDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const guide = getGuideBySlug(slug, 'compare')

  if (!guide) {
    notFound()
  }

  return <GuideArticleView guide={guide} />
}
