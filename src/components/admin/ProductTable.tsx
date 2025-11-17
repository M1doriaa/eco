"use client";

import useSWR from "swr";
import { useState } from "react";
import { apiFetch } from "@/services/api-client";
import { formatCurrency } from "@/utils/format";
import type { ProductSummary } from "@/types";

const fetcher = (url: string) => apiFetch(url);

export function ProductTable() {
  const { data, mutate, isLoading } = useSWR("/api/products?admin=true&pageSize=50", fetcher);
  const [status, setStatus] = useState("");

  const handleDelete = async (slug: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    setStatus("");
    try {
      await apiFetch(`/api/products/${slug}`, {
        method: "DELETE",
      });
      setStatus("Đã xóa sản phẩm.");
      await mutate();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Không thể xóa sản phẩm.",
      );
    }
  };

  if (isLoading) {
    return <p className="text-sm text-neutral-500">Đang tải sản phẩm...</p>;
  }

  type ProductApi = {
    _id: string;
    name: string;
    slug: string;
    sku: string;
    price: number;
    salePrice?: number;
    stock: number;
    featured?: boolean;
    images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
  };

  const products: ProductSummary[] = (data?.data?.items ?? []).map(
    (item: ProductApi) => ({
      _id: item._id,
      name: item.name,
      slug: item.slug,
      sku: item.sku,
      price: item.price,
      salePrice: item.salePrice,
      stock: item.stock,
      featured: item.featured,
      images: item.images ?? [],
    }),
  );

  return (
    <div className="space-y-4">
      {status && (
        <p className="text-sm text-emerald-600">{status}</p>
      )}
      <div className="overflow-hidden rounded-2xl border border-neutral-200">
        <table className="w-full min-w-[640px] text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Sản phẩm</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Giá bán</th>
              <th className="px-4 py-3">Kho hàng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-medium text-neutral-800">
                  {product.name}
                </td>
                <td className="px-4 py-3 text-center">{product.sku}</td>
                <td className="px-4 py-3 text-center">
                  {formatCurrency(product.salePrice ?? product.price)}
                </td>
                <td className="px-4 py-3 text-center">
                  {product.stock} sản phẩm
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      product.status === "published"
                        ? "bg-emerald-50 text-emerald-600"
                        : product.status === "draft"
                          ? "bg-neutral-100 text-neutral-600"
                          : "bg-rose-50 text-rose-500"
                    }`}
                  >
                    {product.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(product.slug)}
                    className="text-sm font-semibold text-rose-500 hover:text-rose-600"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={6}>
                  Chưa có sản phẩm nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


