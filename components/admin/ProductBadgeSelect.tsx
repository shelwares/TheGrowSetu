import { PRODUCT_BADGE_OPTIONS } from '@/lib/product-badges'

interface ProductBadgeSelectProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

/** Controlled select dropdown for choosing an optional product badge label in admin forms. */
export function ProductBadgeSelect({ value, onChange, disabled }: ProductBadgeSelectProps) {
  return (
    <div>
      <label htmlFor="badge_label" className="block text-sm font-semibold text-slate-900 mb-1.5">
        Badge Label
      </label>
      <select
        id="badge_label"
        name="badge_label"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <option value="">None</option>
        {PRODUCT_BADGE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}
