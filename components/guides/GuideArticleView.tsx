import Link from 'next/link'
import { ArrowRight, Calendar, ChevronRight, User, FileText } from 'lucide-react'
import {
  ArticleSchema,
  BreadcrumbSchema,
  FAQSchema,
} from '@/components/seo/structured-data'
import { getGuideUrl, type GuideEntry } from '@/lib/content/guides'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://thegrowsetu.com'

interface GuideArticleViewProps {
  guide: GuideEntry
}

export function GuideArticleView({ guide }: GuideArticleViewProps) {
  const path = getGuideUrl(guide)
  const fullUrl = `${BASE_URL}${path}`
  const sectionLabel = guide.routeType === 'compare' ? 'Compare' : 'Guides'

  const breadcrumbItems = [
    { name: 'Home', url: BASE_URL },
    { name: sectionLabel, url: `${BASE_URL}${path}` },
    { name: guide.title, url: fullUrl },
  ]

  return (
    <article className="max-w-4xl mx-auto px-4 py-12 sm:py-16">
      <ArticleSchema
        headline={guide.title}
        description={guide.description}
        url={fullUrl}
        datePublished={guide.lastUpdatedIso}
        dateModified={guide.lastUpdatedIso}
        authorName={guide.author}
      />
      <FAQSchema faqs={guide.faqs} />
      <BreadcrumbSchema items={breadcrumbItems} />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
          <li>
            <Link href="/" className="hover:text-brand-primary-600 transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-4 h-4 text-ink-400" />
          </li>
          <li className="text-ink-600 font-medium">{sectionLabel}</li>
          <li aria-hidden="true">
            <ChevronRight className="w-4 h-4 text-ink-400" />
          </li>
          <li className="text-ink-900 font-medium truncate max-w-xs sm:max-w-md" aria-current="page">
            {guide.title}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-10 pb-8 border-b border-ink-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-primary-50 text-brand-primary-700 border border-brand-primary-100 mb-4">
          <FileText className="w-3.5 h-3.5" />
          <span>{guide.routeType === 'compare' ? 'Sourcing Comparison' : 'Founder Guide'}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-ink-900 mb-4 font-display tracking-tight leading-tight">
          {guide.title}
        </h1>

        <p className="text-lg text-ink-600 leading-relaxed mb-6">{guide.description}</p>

        <div className="flex flex-wrap items-center gap-5 text-sm text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-brand-primary-600" />
            <span>By {guide.author}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-brand-primary-600" />
            <time dateTime={guide.lastUpdatedIso}>Last updated: {guide.lastUpdated}</time>
          </span>
        </div>
      </header>

      {/* Answer-First Section (First H2) */}
      <section className="mb-12 bg-brand-primary-50/70 border border-brand-primary-100 rounded-2xl p-6 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-ink-900 mb-3 font-display">
          {guide.answerFirstHeading}
        </h2>
        <p className="text-ink-700 leading-relaxed text-base sm:text-lg">
          {guide.answerFirstBody}
        </p>
      </section>

      {/* Main Content Sections */}
      <div className="space-y-10 mb-12">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-bold text-ink-900 mb-4 font-display tracking-tight">
              {section.heading}
            </h2>
            <div className="space-y-4 text-ink-700 leading-relaxed text-base">
              {section.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-4 space-y-2 list-disc list-inside text-ink-700 bg-ink-50 rounded-xl p-5 border border-ink-200">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Data / Example Table */}
      <section className="mb-12">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-xl font-bold text-ink-900 font-display">
            {guide.table.caption}
          </h2>
          {guide.table.isExample && (
            <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
              Illustrative Example
            </span>
          )}
        </div>
        <div className="overflow-x-auto border border-ink-200 rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-200">
                {guide.table.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="px-4 py-3.5 font-semibold text-ink-900 whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {guide.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-ink-50/60 transition-colors">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`px-4 py-3.5 text-ink-700 ${
                        cellIndex === 0 ? 'font-medium text-ink-900' : ''
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Primary CTA */}
      <section className="mb-12 bg-gradient-to-br from-brand-primary-900 to-brand-primary-700 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <h2 className="text-2xl font-bold mb-2 font-display">
          Need a Product Without High Factory MOQ?
        </h2>
        <p className="text-brand-primary-100 mb-6 leading-relaxed max-w-2xl">
          Tell us what you want to source. When 10+ founders request the same product, we create a pool and work with manufacturers to unlock better pricing. No payment is collected until the pool is confirmed.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/request-product"
            className="inline-flex items-center gap-2 bg-brand-accent-500 hover:bg-brand-accent-600 text-ink-900 font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            <span>Submit a product request — no payment until a pool fills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-3 rounded-xl transition-colors"
          >
            See How It Works
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-ink-900 mb-6 font-display">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-ink-200 border border-ink-200 rounded-2xl overflow-hidden bg-white">
          {guide.faqs.map((faq, index) => (
            <details key={index} className="group" open={index === 0}>
              <summary className="flex justify-between items-start gap-4 px-6 py-5 cursor-pointer list-none hover:bg-ink-50 transition-colors">
                <h3 className="text-base font-semibold text-ink-900 font-display">
                  {faq.question}
                </h3>
                <span className="text-brand-primary-600 font-bold text-xl flex-shrink-0 mt-0.5 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-6 pb-5 text-ink-600 leading-relaxed border-t border-ink-100 pt-4">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Related Guides & Internal Links */}
      <section className="border-t border-ink-200 pt-10">
        <h2 className="text-xl font-bold text-ink-900 mb-4 font-display">
          Related Guides &amp; Resources
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {guide.internalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group block p-5 rounded-xl border border-ink-200 bg-white hover:border-brand-primary-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between gap-2 font-semibold text-ink-900 group-hover:text-brand-primary-600 transition-colors mb-1">
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <p className="text-sm text-ink-600">{link.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
