import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getBuyerProductRequests } from '@/lib/actions/product-request'
import { PRODUCT_REQUEST_STATUS_BADGES } from '@/lib/product-request-types'
import { PlusCircle, Package, Clock, Calendar } from 'lucide-react'

export const metadata: Metadata = {
  title: 'My Product Requests',
  description: 'Track the custom product sourcing requests you have submitted.',
}

export default async function BuyerRequestsPage() {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?next=/dashboard/requests')
  }

  const requests = await getBuyerProductRequests()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Product Requests</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track custom product sourcing requests you have submitted.
          </p>
        </div>

        <Link
          href="/request-product"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Submit New Product Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 sm:p-16 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h2 className="font-bold text-slate-900 text-xl mb-2">No product requests yet</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
            Looking for a product that isn&apos;t in an active pool? Submit a sourcing request and our team will aggregate buyer demand.
          </p>
          <Link
            href="/request-product"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Submit New Product Request
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase font-medium">
                  <th className="px-6 py-3.5 text-left">Product Name</th>
                  <th className="px-6 py-3.5 text-left">Quantity</th>
                  <th className="px-6 py-3.5 text-left">Timeline</th>
                  <th className="px-6 py-3.5 text-left">Status</th>
                  <th className="px-6 py-3.5 text-left">Submitted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => {
                  const statusCfg =
                    PRODUCT_REQUEST_STATUS_BADGES[req.status] ||
                    PRODUCT_REQUEST_STATUS_BADGES.pending

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{req.product_name}</div>
                        {req.additional_details && (
                          <p className="text-xs text-slate-500 mt-0.5 max-w-md truncate" title={req.additional_details}>
                            {req.additional_details}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-700">
                        {req.quantity.toLocaleString()} units
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {req.timeline}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusCfg.badgeClass}`}
                        >
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500 text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(req.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
