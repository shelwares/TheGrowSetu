export const PRODUCT_BADGE_OPTIONS = [
  'Coming Soon',
  'New Arrival',
  'Trending',
  'Best Seller',
  'Limited Stock',
] as const

export type ProductBadgeLabel = (typeof PRODUCT_BADGE_OPTIONS)[number]

export interface Product {
  id: string
  name: string
  description?: string | null
  category?: string | null
  base_image?: string | null
  badge_label?: string | null
  created_at?: string
}

const PRODUCT_BADGE_STYLES: Record<string, string> = {
  'Coming Soon': 'bg-amber-100 text-amber-800 border border-amber-300',
  'New Arrival': 'bg-emerald-100 text-emerald-800 border border-emerald-300',
  'Trending': 'bg-red-100 text-red-800 border border-red-300',
  'Best Seller': 'bg-purple-100 text-purple-800 border border-purple-300',
  'Limited Stock': 'bg-orange-100 text-orange-800 border border-orange-300',
}

const DEFAULT_PRODUCT_BADGE_STYLE = 'bg-gray-100 text-gray-800 border border-gray-200'

/** Returns Tailwind color classes for a product badge label with a neutral fallback. */
export function getProductBadgeClasses(label: string): string {
  return PRODUCT_BADGE_STYLES[label] ?? DEFAULT_PRODUCT_BADGE_STYLE
}
