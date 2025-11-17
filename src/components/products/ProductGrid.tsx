import { ProductCard } from "@/components/products/ProductCard";
import type { ProductSummary } from "@/types";

interface ProductGridProps {
  products: ProductSummary[];
  emptyText?: string;
}

export function ProductGrid({ products, emptyText }: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-12 text-center text-neutral-500">
        {emptyText ?? "Hiện chưa có sản phẩm nào."}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
        />
      ))}
    </div>
  );
}


