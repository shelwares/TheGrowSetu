import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'How It Works — Pooled Buying in 5 Steps',
  description: 'Learn how TheGrowSetu pooled buying works. Join a pool, watch prices drop as more buyers join, then get quality-checked products delivered. Factory rates, no factory MOQ.',
  alternates: { canonical: 'https://thegrowsetu.com/how-it-works' },
}

const steps = [
  {
    number: '01',
    title: 'Browse Active Pools',
    description:
      'Explore our curated list of active product pools — perfume, garments, cosmetics, and more. Each pool shows the current quantity, pricing tiers, and deadline.',
    icon: '🔍',
  },
  {
    number: '02',
    title: 'Join with Your Quantity',
    description:
      'Commit to the quantity you need. No upfront payment required. Your slot is reserved instantly. The more buyers that join, the lower the price drops for everyone.',
    icon: '✋',
  },
  {
    number: '03',
    title: 'Watch the Price Drop',
    description:
      'As the pool fills up, pricing tiers unlock automatically. Every new buyer benefits the entire pool — a true collective buying advantage.',
    icon: '📉',
  },
  {
    number: '04',
    title: 'Pool Closes & Manufacturing Begins',
    description:
      'Once the pool hits its target (or deadline), we confirm the order, contact each buyer by phone/WhatsApp to collect payment, and place the factory order. You pay only the final locked-in price — no advance payment at join time.',
    icon: '🏭',
  },
  {
    number: '05',
    title: 'QC Check + Delivery to Your Door',
    description:
      'For orders above ₹1,00,000 we run a 2-step quality inspection — at the factory and before dispatch. Products are then shipped directly to each buyer\'s address.',
    icon: '🚚',
  },
]

export default function HowItWorksPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold text-ink-900 mb-4 font-display">How It Works</h1>
      <p className="text-xl text-ink-500 mb-8 max-w-2xl">
        Pooled buying in 5 simple steps. Join any quantity, get factory pricing, zero inventory risk.
      </p>

      {/* No advance payment callout */}
      <div className="bg-brand-primary-50 border border-brand-primary-200 rounded-xl px-6 py-4 mb-12 flex items-center gap-3">
        <span className="text-2xl flex-shrink-0">💡</span>
        <p className="text-brand-primary-900 font-medium">
          <strong>No Advance Payment Required.</strong> You commit to a quantity when you join — payment is only collected after the pool successfully fills.
        </p>
      </div>

      <div className="space-y-12">
        {steps.map((step, index) => (
          <div
            key={step.number}
            className="flex gap-8 items-start group"
          >
            {/* Step number + connector */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary-600 text-white flex items-center justify-center text-xl font-bold shadow-lg group-hover:bg-brand-primary-700 transition-colors">
                {step.icon}
              </div>
              {index < steps.length - 1 && (
                <div className="w-0.5 h-12 bg-brand-primary-200 mt-3" />
              )}
            </div>

            {/* Content */}
            <div className="pb-4">
              <div className="text-xs font-bold text-brand-primary-500 uppercase tracking-widest mb-1">
                Step {step.number}
              </div>
              <h2 className="text-xl font-bold text-ink-900 mb-2 font-display">{step.title}</h2>
              <p className="text-ink-600 leading-relaxed">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-brand-primary-50 rounded-2xl p-8 border border-brand-primary-100 text-center">
        <h2 className="text-2xl font-bold text-ink-900 mb-3 font-display">Ready to start?</h2>
        <p className="text-ink-600 mb-6">Browse active pools and join your first one today.</p>
        <a
          href="/pools"
          className="inline-block bg-brand-primary-600 hover:bg-brand-primary-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
        >
          Explore Active Pools →
        </a>
      </div>

      {/* Related Sourcing Guides */}
      <div className="mt-12 border-t border-ink-200 pt-10">
        <h2 className="text-xl font-bold text-ink-900 mb-4 font-display">
          Learn More About Pooled Buying &amp; MOQs
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/guides/how-pooled-buying-works"
            className="block p-4 rounded-xl border border-ink-200 hover:border-brand-primary-300 transition-colors"
          >
            <div className="font-semibold text-ink-900 mb-1">How Pooled Buying Works →</div>
            <p className="text-sm text-ink-600">See how 10+ founders combine demand with zero advance payment.</p>
          </Link>
          <Link
            href="/guides/moq-problem-india"
            className="block p-4 rounded-xl border border-ink-200 hover:border-brand-primary-300 transition-colors"
          >
            <div className="font-semibold text-ink-900 mb-1">The MOQ Problem in India →</div>
            <p className="text-sm text-ink-600">Why factories set high minimums and how small brands navigate them.</p>
          </Link>
          <Link
            href="/compare/pooled-buying-vs-indiamart-vs-wholesale"
            className="block p-4 rounded-xl border border-ink-200 hover:border-brand-primary-300 transition-colors sm:col-span-2"
          >
            <div className="font-semibold text-ink-900 mb-1">Pooled Buying vs IndiaMART vs Wholesale →</div>
            <p className="text-sm text-ink-600">Compare sourcing channels side by side for small Indian buyers.</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
