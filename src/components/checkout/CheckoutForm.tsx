"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema } from "@/lib/validators";
import { z } from "zod";
import { createOrder } from "@/services/order-service";
import { useCartStore } from "@/hooks/useCartStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/utils/format";

const paymentMethods = [
  { value: "cod", label: "Thanh toán khi nhận hàng (COD)" },
  { value: "bank_transfer", label: "Chuyển khoản ngân hàng" },
  { value: "vnpay", label: "VNPay" },
  { value: "momo", label: "MoMo" },
];

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const { items, clear } = useCartStore();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "cod",
      items,
    },
  });

  const onSubmit = async (data: CheckoutFormValues) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          sku: item.sku,
          price: item.price,
          salePrice: item.salePrice,
          quantity: item.quantity,
          image: item.image,
          options: item.options,
          stock: item.stock,
        })),
      };

      const response = await createOrder(payload);
      if (response.success) {
        clear();
        router.push(`/checkout/success?code=${response.data.code}`);
      }
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Không thể tạo đơn hàng, vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-10 text-center text-neutral-500">
        Giỏ hàng của bạn đang trống.
      </div>
    );
  }

  const orderTotal = items.reduce((sum, item) => {
    const price = item.salePrice ?? item.price;
    return sum + price * item.quantity;
  }, 0);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-6 lg:grid-cols-[2fr_1fr]"
    >
      <div className="space-y-6">
        <section className="rounded-2xl border border-neutral-200/70 bg-white p-5">
          <h3 className="text-lg font-semibold text-neutral-800">
            Thông tin khách hàng
          </h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Họ và tên
              </label>
              <input
                {...register("customer.name")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.customer?.name && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.customer.name.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Email
              </label>
              <input
                {...register("customer.email")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.customer?.email && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.customer.email.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Số điện thoại
              </label>
              <input
                {...register("customer.phone")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.customer?.phone && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.customer.phone.message}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200/70 bg-white p-5">
          <h3 className="text-lg font-semibold text-neutral-800">
            Địa chỉ giao hàng
          </h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Người nhận
              </label>
              <input
                {...register("shipping.recipientName")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.shipping?.recipientName && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.shipping.recipientName.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Số điện thoại
              </label>
              <input
                {...register("shipping.phone")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.shipping?.phone && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.shipping.phone.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Tỉnh/Thành phố
              </label>
              <input
                {...register("shipping.province")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.shipping?.province && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.shipping.province.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-600">
                Quận/Huyện
              </label>
              <input
                {...register("shipping.district")}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {errors.shipping?.district && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.shipping.district.message}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-neutral-600">
              Phường/Xã
            </label>
            <input
              {...register("shipping.ward")}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.shipping?.ward && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.shipping.ward.message}
              </p>
            )}
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-neutral-600">
              Địa chỉ chi tiết
            </label>
            <input
              {...register("shipping.street")}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.shipping?.street && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.shipping.street.message}
              </p>
            )}
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-neutral-600">
              Ghi chú cho đơn hàng
            </label>
            <textarea
              {...register("note")}
              rows={3}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              placeholder="Ví dụ: Giao giờ hành chính, giao tại cổng..."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200/70 bg-white p-5">
          <h3 className="text-lg font-semibold text-neutral-800">
            Phương thức thanh toán
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {paymentMethods.map((method) => (
              <label
                key={method.value}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3 py-3 text-sm text-neutral-600 transition hover:border-emerald-400"
              >
                <input
                  type="radio"
                  value={method.value}
                  {...register("paymentMethod")}
                  className="h-4 w-4 text-emerald-500 focus:ring-emerald-500"
                />
                {method.label}
              </label>
            ))}
          </div>
          {errors.paymentMethod && (
            <p className="mt-2 text-xs text-rose-500">
              {errors.paymentMethod.message}
            </p>
          )}
        </section>
      </div>

      <aside className="space-y-4 rounded-2xl border border-neutral-200/70 bg-white p-5">
        <h3 className="text-lg font-semibold text-neutral-800">Đơn hàng</h3>
        <ul className="divide-y divide-neutral-100 text-sm text-neutral-600">
          {items.map((item) => (
            <li key={`${item.productId}-${item.variantId}`} className="py-3">
              <div className="flex items-center justify-between">
                <p>
                  {item.name}{" "}
                  <span className="text-xs text-neutral-400">
                    × {item.quantity}
                  </span>
                </p>
                <p className="font-medium text-neutral-800">
                  {formatCurrency(
                    (item.salePrice ?? item.price) * item.quantity,
                  )}
                </p>
              </div>
              {item.options && (
                <p className="mt-1 text-xs text-neutral-400">
                  {Object.entries(item.options)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(" • ")}
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span>Tạm tính</span>
            <span className="font-medium text-neutral-800">
              {formatCurrency(orderTotal)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span>Vận chuyển</span>
            <span>Đang tính...</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span>Giảm giá</span>
            <span>0</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
            <span>Tổng cộng</span>
            <span>{formatCurrency(orderTotal)}</span>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:bg-neutral-300"
        >
          {loading ? "Đang xử lý..." : "Đặt hàng ngay"}
        </button>
      </aside>
    </form>
  );
}


