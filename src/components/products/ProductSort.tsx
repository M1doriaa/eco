"use client";

import { useRouter, useSearchParams } from "next/navigation";

const sortOptions = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp đến Cao" },
  { value: "price_desc", label: "Giá: Cao đến Thấp" },
  { value: "best_seller", label: "Bán chạy nhất" },
  { value: "rating", label: "Đánh giá cao" },
];

export function ProductSort() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "newest";

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", event.target.value);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-3 rounded-full border border-neutral-200/70 bg-white px-3 py-2">
      <span className="text-sm text-neutral-500">Sắp xếp:</span>
      <select
        value={sort}
        onChange={handleChange}
        className="border-none bg-transparent text-sm font-medium text-neutral-800 focus:outline-none focus:ring-0"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}



