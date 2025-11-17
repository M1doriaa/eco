"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@/utils/format";
import { useCartStore } from "@/hooks/useCartStore";
import { useRouter } from "next/navigation";

export function CartSummary() {
  const { items } = useCartStore();
  const router = useRouter();
  const [couponCode, setCouponCode] = useState("");

  const { subTotal } = useMemo(() => {
    const subTotalCalc = items.reduce((sum, item) => {
      const price = item.salePrice ?? item.price;
      return sum + price * item.quantity;
    }, 0);
    return { subTotal: subTotalCalc };
  }, [items]);

  return (
    <aside className="space-y-4 rounded-2xl border border-neutral-200/70 bg-white p-5">
      <h3 className="text-lg font-semibold text-neutral-800">Tổng kết đơn hàng</h3>
      <div className="space-y-3 text-sm text-neutral-600">
        <div className="flex items-center justify-between">
          <span>Tạm tính</span>
          <span className="font-semibold text-neutral-800">
            {formatCurrency(subTotal)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Khuyến mãi</span>
          <span>-</span>
        </div>
        <div className="flex items-center justify-between border-t border-dashed border-neutral-200 pt-3 text-base font-semibold text-neutral-800">
          <span>Tổng cộng</span>
          <span>{formatCurrency(subTotal)}</span>
        </div>
      </div>
      <div className="rounded-xl border border-dashed border-neutral-300 p-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Mã giảm giá
        </label>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
            placeholder="Nhập mã tại đây"
            className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            className="rounded-lg border border-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
          >
            Áp dụng
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => router.push("/checkout")}
        disabled={items.length === 0}
        className="w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:bg-neutral-300"
      >
        Tiến hành thanh toán
      </button>
    </aside>
  );
}



