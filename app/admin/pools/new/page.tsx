"use client";

import { createPool, getAdminProducts, getProductRequests } from "@/lib/actions/admin";
import Link from "next/link";
import { useState, useEffect, use, useMemo } from "react";

interface ProductOption {
  id: string;
  name: string;
}

interface LinkableRequest {
  id: string;
  pool_id?: string | null;
  product_name: string;
  quantity: number;
  timeline: string;
  status: string;
  created_at: string;
}

export default function NewPoolPage({
  searchParams,
}: {
  searchParams: Promise<{
    product_id?: string;
    request_ids?: string;
    suggested_name?: string;
    target_qty?: string;
  }>;
}) {
  const resolvedSearchParams = use(searchParams);
  const preselectedIds = useMemo(
    () =>
      (resolvedSearchParams.request_ids || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [resolvedSearchParams.request_ids]
  );

  const [products, setProducts] = useState<ProductOption[]>([]);
  const [requests, setRequests] = useState<LinkableRequest[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    resolvedSearchParams.product_id || ""
  );
  const [targetQuantity, setTargetQuantity] = useState<string>(
    resolvedSearchParams.target_qty || ""
  );
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>(preselectedIds);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tiers, setTiers] = useState([
    { min_qty: 0, max_qty: 100, buyer_price: 0, logistics_fee: 0 },
  ]);

  useEffect(() => {
    Promise.all([getAdminProducts(), getProductRequests()]).then(([prodList, reqList]) => {
      setProducts(prodList);
      const unlinkedReqs = (reqList || []).filter(
        (r: LinkableRequest) => r.status !== "rejected" && (!r.pool_id || preselectedIds.includes(r.id))
      );
      setRequests(unlinkedReqs);

      // Auto-select product matching suggested_name if product_id wasn't provided
      if (!resolvedSearchParams.product_id && resolvedSearchParams.suggested_name) {
        const needle = resolvedSearchParams.suggested_name.trim().toLowerCase();
        const match = prodList.find(
          (p: ProductOption) =>
            p.name.trim().toLowerCase() === needle ||
            p.name.trim().toLowerCase().includes(needle)
        );
        if (match) {
          setSelectedProductId(match.id);
        }
      }
    });
  }, [preselectedIds, resolvedSearchParams.product_id, resolvedSearchParams.suggested_name]);

  const toggleRequestSelection = (id: string) => {
    setSelectedRequestIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedProductName = useMemo(() => {
    return products.find((p) => p.id === selectedProductId)?.name?.toLowerCase().trim() || "";
  }, [products, selectedProductId]);

  const sortedLinkableRequests = useMemo(() => {
    return [...requests].sort((a, b) => {
      const aSelected = selectedRequestIds.includes(a.id) ? 1 : 0;
      const bSelected = selectedRequestIds.includes(b.id) ? 1 : 0;
      if (aSelected !== bSelected) return bSelected - aSelected;
      const aMatch = selectedProductName && a.product_name.toLowerCase().includes(selectedProductName) ? 1 : 0;
      const bMatch = selectedProductName && b.product_name.toLowerCase().includes(selectedProductName) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [requests, selectedRequestIds, selectedProductName]);

  const addTier = () => {
    const last = tiers[tiers.length - 1];
    setTiers([
      ...tiers,
      {
        min_qty: last.max_qty + 1,
        max_qty: last.max_qty + 100,
        buyer_price: 0,
        logistics_fee: 0,
      },
    ]);
  };

  const removeTier = (index: number) => {
    if (tiers.length <= 1) return;
    const newTiers = tiers.filter((_, i) => i !== index);
    setTiers(newTiers);
  };

  const updateTier = (index: number, field: string, value: number | string) => {
    const newTiers = [...tiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setTiers(newTiers);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link href="/admin/pools" className="text-slate-500 hover:text-slate-700 text-sm">
          ← Back to Pools
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Launch New Pool</h1>
      </div>

      {resolvedSearchParams.suggested_name && !selectedProductId && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            Creating pool for requested product:{" "}
            <strong>{resolvedSearchParams.suggested_name}</strong>. Select an existing product below or add it to the catalog first.
          </div>
          <Link
            href="/admin/products/new"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-indigo-950 hover:bg-amber-600 shrink-0 text-center"
          >
            + Add New Product
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
          {errorMsg}
        </div>
      )}

      <form
        action={async (formData: FormData) => {
          setIsSubmitting(true);
          setErrorMsg(null);
          formData.append("tier_count", tiers.length.toString());
          formData.append("linked_request_ids", selectedRequestIds.join(","));
          tiers.forEach((t, i) => {
            formData.append(`tier_min_${i + 1}`, t.min_qty.toString());
            formData.append(`tier_price_${i + 1}`, t.buyer_price.toString());
            formData.append(`tier_logistics_${i + 1}`, t.logistics_fee.toString());
          });
          const result = await createPool(formData);
          if (result?.error) {
            setErrorMsg(result.error);
            setIsSubmitting(false);
          }
        }}
        className="space-y-6"
      >
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Pool Details</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700">Product</label>
            <select
              name="product_id"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-2"
              required
            >
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Target Quantity</label>
            <input
              name="target_quantity"
              type="number"
              min="1"
              value={targetQuantity}
              onChange={(e) => setTargetQuantity(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Deadline</label>
            <input
              name="deadline"
              type="datetime-local"
              className="w-full border border-slate-300 rounded-lg px-4 py-2"
              required
            />
          </div>
        </div>

        {/* Link Demand Requests */}
        {sortedLinkableRequests.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Link Founder Product Requests ({selectedRequestIds.length} selected)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selected requests will be marked Sourced and linked to this pool for public demand validation metrics.
                </p>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {sortedLinkableRequests.map((req) => {
                const checked = selectedRequestIds.includes(req.id);
                return (
                  <label
                    key={req.id}
                    className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 ${
                      checked ? "bg-indigo-50/50" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRequestSelection(req.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{req.product_name}</p>
                        <p className="text-xs text-slate-500">
                          {req.timeline} &bull; {new Date(req.created_at).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full shrink-0">
                      {req.quantity.toLocaleString()} units
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Pricing Tiers</h2>
            <button
              type="button"
              onClick={addTier}
              className="text-sm bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700"
            >
              + Add Tier
            </button>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-500 uppercase font-medium">
                <th className="px-4 py-2 text-left">Min</th>
                <th className="px-4 py-2 text-left">Max</th>
                <th className="px-4 py-2 text-left">Price (₹)</th>
                <th className="px-4 py-2 text-left">Logistics (₹)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((t, i) => (
                <tr key={i}>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={t.min_qty}
                      onChange={(e) => updateTier(i, "min_qty", parseInt(e.target.value))}
                      className="w-16 border rounded px-2 py-1"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={t.max_qty}
                      onChange={(e) => updateTier(i, "max_qty", parseInt(e.target.value))}
                      className="w-16 border rounded px-2 py-1"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={t.buyer_price}
                      onChange={(e) => updateTier(i, "buyer_price", parseFloat(e.target.value))}
                      className="w-20 border rounded px-2 py-1"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={t.logistics_fee}
                      onChange={(e) => updateTier(i, "logistics_fee", parseFloat(e.target.value))}
                      className="w-20 border rounded px-2 py-1"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeTier(i)}
                      className="text-red-500 text-xs hover:text-red-700"
                      disabled={tiers.length <= 1}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-amber-500 hover:bg-amber-600 text-indigo-950 font-bold px-6 py-3 rounded-lg text-lg transition disabled:opacity-60"
        >
          {isSubmitting ? "Launching Pool..." : "Launch Pool 🚀"}
        </button>
      </form>
    </div>
  );
}
