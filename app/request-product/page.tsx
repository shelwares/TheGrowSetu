import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getBuyerProductRequests } from '@/lib/actions/product-request'
import { getProfile } from '@/lib/actions/profile'
import { toProductSlug } from '@/lib/pool-utils'
import RequestProductClient from './RequestProductClient'

export const metadata: Metadata = {
  title: 'Request a Product',
  description: 'Submit a custom product sourcing request to unlock pooled factory pricing.',
}

async function resolveProductNameParam(rawParam: string): Promise<string> {
  const trimmed = rawParam.trim()
  if (!trimmed) return ''

  // If the query param is a kebab-case slug (e.g. from closed pool CTAs), match it back to the catalog product name
  if (/^[a-z0-9-]+$/.test(trimmed)) {
    try {
      const supabase = await getSupabaseServerClient()
      const { data } = await supabase.from('products').select('name')
      const matched = (data || []).find((p) => toProductSlug(p.name) === trimmed)
      if (matched?.name) return matched.name
    } catch {
      // Ignore lookup errors and fall back cleanly
    }
    return trimmed
      .split('-')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }

  return trimmed
}

export default async function RequestProductPage({
  searchParams,
}: {
  searchParams?: Promise<{ product?: string }>
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const rawProductParam = resolvedSearchParams?.product || ''

  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?next=/request-product')
  }

  const [profile, requests, resolvedProductName] = await Promise.all([
    getProfile(),
    getBuyerProductRequests(),
    resolveProductNameParam(rawProductParam),
  ])

  return (
    <RequestProductClient
      initialRequests={requests}
      buyerName={profile?.full_name || undefined}
      defaultProductName={resolvedProductName}
    />
  )
}
