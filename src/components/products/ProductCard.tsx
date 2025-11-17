import Link from "next/link";
import Image from "next/image";
import { formatCurrency } from "@/utils/format";
import type { ProductSummary } from "@/types";

interface ProductCardProps {
  product: ProductSummary;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images?.find((image) => image.isPrimary)?.url ??
    product.images?.[0]?.url ??
    "https://images.unsplash.com/photo-1521579971123-1192931a1452?auto=format&fit=crop&w=800&q=80";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/70 bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-64 w-full overflow-hidden bg-neutral-100">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {product.isFlashSale && product.flashSaleEndsAt && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold uppercase text-white">
            Flash Sale
          </span>
        )}
        {product.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold uppercase text-white">
            Đề xuất
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="line-clamp-2 text-sm font-medium text-neutral-800">
          {product.name}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-emerald-600">
            {formatCurrency(product.salePrice ?? product.price)}
          </span>
          {product.salePrice && (
            <span className="text-sm text-neutral-400 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        <p className="text-xs uppercase tracking-wide text-emerald-500">
          {product.stock > 0 ? "Còn hàng" : "Hết hàng"}
        </p>
      </div>
    </Link>
  );
}


