"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchCategories } from "@/services/category-service";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

export function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories()
      .then((response) => setCategories(response.data))
      .finally(() => setLoading(false));
  }, []);

  const handleFilterChange = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <aside className="space-y-6 rounded-2xl border border-neutral-200/80 p-5">
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-700">
          Danh mục
        </h3>
        <div className="mt-4 space-y-2 text-sm">
          {loading ? (
            <p className="text-neutral-500">Đang tải...</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleFilterChange("category", null)}
                className={`block w-full rounded-lg px-3 py-2 text-left transition hover:bg-emerald-50 ${!searchParams.get("category") ? "bg-emerald-50 text-emerald-600" : "text-neutral-600"}`}
              >
                Tất cả sản phẩm
              </button>
              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => handleFilterChange("category", category.slug)}
                  className={`block w-full rounded-lg px-3 py-2 text-left transition hover:bg-emerald-50 ${searchParams.get("category") === category.slug ? "bg-emerald-50 text-emerald-600" : "text-neutral-600"}`}
                >
                  {category.name}
                </button>
              ))}
            </>
          )}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-700">
          Khoảng giá
        </h3>
        <div className="mt-4 space-y-2 text-sm text-neutral-600">
          {[
            { label: "Dưới 500.000đ", min: "0", max: "500000" },
            { label: "500.000đ - 1.000.000đ", min: "500000", max: "1000000" },
            { label: "1.000.000đ - 3.000.000đ", min: "1000000", max: "3000000" },
            { label: "Trên 3.000.000đ", min: "3000000", max: "" },
          ].map((range) => {
            const isActive =
              searchParams.get("minPrice") === range.min &&
              searchParams.get("maxPrice") === range.max;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => {
                  handleFilterChange(
                    "minPrice",
                    range.min !== "0" ? range.min : null,
                  );
                  handleFilterChange(
                    "maxPrice",
                    range.max ? range.max : null,
                  );
                }}
                className={`block w-full rounded-lg px-3 py-2 text-left transition hover:bg-emerald-50 ${isActive ? "bg-emerald-50 text-emerald-600" : "text-neutral-600"}`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}



