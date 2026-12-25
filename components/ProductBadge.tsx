import { cn } from '@/lib/utils'
import { getProductBadgeClasses } from '@/lib/product-badges'

interface ProductBadgeProps {
  label?: string | null
  className?: string
}

/** Renders an admin-configured promotional badge pill when `label` is non-empty. */
export function ProductBadge({ label, className }: ProductBadgeProps) {
  const trimmed = label?.trim()
  if (!trimmed) return null

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm',
        getProductBadgeClasses(trimmed),
        className
      )}
    >
      {trimmed}
    </span>
  )
}
