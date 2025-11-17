"use client";

import Image from "next/image";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { formatCurrency } from "@/utils/format";
import { useCartStore } from "@/hooks/useCartStore";
import type { CartItem } from "@/types";

interface CartItemCardProps {
  item: CartItem;
}

export function CartItemCard({ item }: CartItemCardProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <div className="grid gap-4 rounded-2xl border border-neutral-200/70 bg-white p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center">
      <div className="relative h-28 w-full overflow-hidden rounded-xl bg-neutral-100 sm:w-28">
        <Image
          src={
            item.image ??
            "https://images.unsplash.com/photo-1521579971123-1192931a1452?auto=format&fit=crop&w=800&q=80"
          }
          alt={item.name}
          fill
          className="object-cover"
        />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-neutral-800">{item.name}</h3>
        {item.options && (
          <p className="mt-1 text-xs text-neutral-500">
            {Object.entries(item.options)
              .map(([key, value]) => `${key}: ${value}`)
              .join(" • ")}
          </p>
        )}
        <p className="mt-3 text-sm font-medium text-emerald-600">
          {formatCurrency(item.salePrice ?? item.price)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-3 sm:items-center">
        <QuantitySelector
          value={item.quantity}
          onChange={(quantity) =>
            updateQuantity(item.productId, quantity, item.variantId)
          }
          max={item.stock}
        />
        <button
          type="button"
          onClick={() => removeItem(item.productId, item.variantId)}
          className="text-xs font-semibold uppercase tracking-wide text-rose-500 hover:text-rose-600"
        >
          Xóa
        </button>
      </div>
    </div>
  );
}


