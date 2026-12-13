'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import PoolCard from '@/components/PoolCard'
import { Button } from '@/components/ui/button'
import { Search, SlidersHorizontal, PlusCircle, MessageSquare } from 'lucide-react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function PoolsDirectoryClient({ initialPools }: { initialPools: any[] }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Derive unique categories from existing products
  const categories = useMemo(() => {
    const set = new Set<string>()
    initialPools.forEach((pool) => {
      const cat = pool?.products?.category?.trim()
      if (cat) set.add(cat)
    })
    return ['All', ...Array.from(set)]
  }, [initialPools])

  // Filter pools client-side
  const filteredPools = useMemo(() => {
    return initialPools.filter((pool) => {
      const productName = pool?.products?.name?.toLowerCase() || ''
      const productDesc = pool?.products?.description?.toLowerCase() || ''
      const productCat = pool?.products?.category || ''
      const query = searchQuery.trim().toLowerCase()

      const matchesSearch =
        !query || productName.includes(query) || productDesc.includes(query)
      const matchesCategory =
        selectedCategory === 'All' ||
        productCat.toLowerCase() === selectedCategory.toLowerCase()

      return matchesSearch && matchesCategory
    })
  }, [initialPools, searchQuery, selectedCategory])

  const requestHref = searchQuery.trim()
    ? `/request-product?product=${encodeURIComponent(searchQuery.trim())}`
    : '/request-product'

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Custom Sourcing Request Banner */}
      <div className="bg-indigo-50/80 border border-indigo-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 text-brand-primary-600 flex items-center justify-center shrink-0 shadow-xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-semibold text-slate-900">
              Can&apos;t find what you&apos;re looking for? Let us source it for you.
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Tell us the product and volume you need, and we&apos;ll set up a factory pool.
            </p>
          </div>
        </div>
        <Button variant="primary" size="sm" asChild className="w-full sm:w-auto shrink-0 gap-1.5">
          <Link href="/request-product">
            <PlusCircle className="w-4 h-4" />
            Request a Custom Product
          </Link>
        </Button>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          {/* Search Bar */}
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search active pools by product name..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-primary-500 focus:ring-4 focus:ring-brand-primary-100 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 self-start sm:self-auto">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Showing {filteredPools.length} of {initialPools.length} pools</span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-primary-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Pools Grid or Empty State */}
      {filteredPools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredPools.map((pool) => (
            <PoolCard key={pool.id} pool={pool} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Search className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            No pools found for this search.
          </h3>
          <p className="text-slate-500 max-w-md mx-auto text-sm mb-6">
            {searchQuery.trim()
              ? `We don't have an active pool matching "${searchQuery.trim()}"${selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''} yet.`
              : `No active pools found in ${selectedCategory} right now.`}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="primary" size="sm" asChild className="w-full sm:w-auto gap-1.5">
              <Link href={requestHref}>
                <PlusCircle className="w-4 h-4" />
                Request this Product
              </Link>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('All')
              }}
              className="w-full sm:w-auto"
            >
              Clear Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

