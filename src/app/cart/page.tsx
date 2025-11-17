"use client";

import { CartItemCard } from "@/components/cart/CartItemCard";
import { CartSummary } from "@/components/cart/CartSummary";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { useCartStore } from "@/hooks/useCartStore";

export default function CartPage() {
  const items = useCartStore((state) => state.items);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Giỏ hàng" },
        ]}
      />
      <h1 className="text-2xl font-semibold text-neutral-800">Giỏ hàng của bạn</h1>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-10 text-center text-neutral-500">
              Giỏ hàng của bạn đang trống. Hãy tiếp tục mua sắm!
            </div>
          )}
          {items.map((item) => (
            <CartItemCard key={`${item.productId}-${item.variantId}`} item={item} />
          ))}
        </div>
        <CartSummary />
      </div>
    </div>
  );
}



