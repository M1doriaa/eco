import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Order } from "@/models/Order";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatCurrency, formatDate } from "@/utils/format";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/utils/constants";
import type { OrderDto } from "@/types";

interface OrderDetailPageProps {
  params: { id: string };
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  await connectDB();
  const order = await Order.findById(params.id).lean();
  if (!order || order.user?.toString() !== user._id.toString()) {
    redirect("/account/orders");
  }

  const orderData: OrderDto = {
    _id: order._id.toString(),
    code: order.code,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    total: order.total,
    items: order.items.map((item) => ({
      product: item.product?.toString() ?? "",
      variantId: item.variantId ?? undefined,
      name: item.name,
      sku: item.sku,
      price: item.price,
      quantity: item.quantity,
      options: item.options ?? undefined,
    })),
    shippingAddress: {
      recipientName: order.shippingAddress.recipientName,
      phone: order.shippingAddress.phone,
      street: order.shippingAddress.street,
      ward: order.shippingAddress.ward,
      district: order.shippingAddress.district,
      province: order.shippingAddress.province,
      note: order.shippingAddress.note ?? undefined,
    },
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <AccountSidebar />
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Tài khoản", href: "/account" },
            { label: "Đơn hàng", href: "/account/orders" },
            { label: orderData.code },
          ]}
        />

        <div className="rounded-2xl border border-neutral-200/70 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4">
            <div>
              <h1 className="text-xl font-semibold text-neutral-800">
                Đơn hàng {orderData.code}
              </h1>
              <p className="mt-1 text-sm text-neutral-500">
                Tạo lúc {formatDate(orderData.createdAt)}
              </p>
            </div>
            <div className="space-y-2 text-sm text-neutral-600">
              <p>
                Trạng thái hiện tại:{" "}
                <span className="font-semibold text-emerald-600">
                  {ORDER_STATUS_LABELS[orderData.status] ?? orderData.status}
                </span>
              </p>
              <p>
                Thanh toán:{" "}
                <span className="font-semibold text-neutral-700">
                  {PAYMENT_METHOD_LABELS[orderData.paymentMethod] ??
                    orderData.paymentMethod}
                </span>{" "}
                • {orderData.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-neutral-200/70 p-4 text-sm text-neutral-600">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                Địa chỉ giao hàng
              </h2>
              <p className="mt-2 font-semibold text-neutral-800">
                {orderData.shippingAddress.recipientName}
              </p>
              <p className="mt-1">{orderData.shippingAddress.phone}</p>
              <p className="mt-1">
                {orderData.shippingAddress.street}, {orderData.shippingAddress.ward},{" "}
                {orderData.shippingAddress.district}, {orderData.shippingAddress.province}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/70 p-4 text-sm text-neutral-600">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                Thông tin vận chuyển
              </h2>
              <p className="mt-2">
                Đơn vị:{" "}
                <span className="font-semibold text-neutral-800">
                  {order.shippingProvider ?? "Đang cập nhật"}
                </span>
              </p>
              <p className="mt-1">
                Mã vận đơn:{" "}
                <span className="font-semibold text-neutral-800">
                  {order.trackingNumber ?? "Đang cập nhật"}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-neutral-200/70">
            <table className="w-full text-sm text-neutral-600">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-4 py-3 text-left">Sản phẩm</th>
                  <th className="px-4 py-3">Số lượng</th>
                  <th className="px-4 py-3">Đơn giá</th>
                  <th className="px-4 py-3 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {orderData.items.map((item) => (
                  <tr key={`${item.product}-${item.variantId ?? "base"}`} className="border-t border-neutral-100">
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-800">
                        {item.name}
                      </p>
                      {item.options && (
                        <p className="text-xs text-neutral-400">
                          {Object.entries(item.options)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(" • ")}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">{item.quantity}</td>
                    <td className="px-4 py-3 text-center">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-neutral-800">
                      {formatCurrency(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-neutral-200/70 bg-neutral-50 p-4 text-sm text-neutral-600">
            <div className="flex items-center justify-between">
              <span>Tạm tính</span>
              <span>{formatCurrency(order.subTotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Giảm giá</span>
              <span>-{formatCurrency(order.discount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Phí vận chuyển</span>
              <span>{formatCurrency(order.shippingFee)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
              <span>Tổng thanh toán</span>
              <span>{formatCurrency(orderData.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
