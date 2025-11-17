import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Order } from "@/models/Order";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatCurrency, formatDate } from "@/utils/format";
import { ORDER_STATUS_LABELS } from "@/utils/constants";

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  await connectDB();
  const ordersRaw = await Order.find({ user: user._id })
    .sort({ createdAt: -1 })
    .lean();

  const orders: OrderDto[] = ordersRaw.map((order) => ({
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
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <AccountSidebar />
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Tài khoản", href: "/account" },
            { label: "Đơn hàng" },
          ]}
        />
        <h1 className="text-2xl font-semibold text-neutral-800">Đơn hàng của tôi</h1>
        <div className="space-y-4">
          {orders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-10 text-center text-neutral-500">
              Bạn chưa có đơn hàng nào. Hãy tiếp tục mua sắm nhé!
            </div>
          )}
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-neutral-200/70 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-600">
                <div>
                  <p className="font-semibold text-neutral-800">
                    Mã đơn: {order.code}
                  </p>
                  <p>{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                    {ORDER_STATUS_LABELS[order.status] ?? order.status}
                  </span>
                  <Link
                    href={`/account/orders/${order._id}`}
                    className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Xem chi tiết
                  </Link>
                </div>
              </div>
              <div className="mt-4 divide-y divide-neutral-100 text-sm text-neutral-600">
                {order.items.map((item) => (
                  <div
                    key={`${item.product}-${item.variantId ?? "base"}`}
                    className="flex items-center justify-between py-2"
                  >
                    <p>
                      {item.name}{" "}
                      <span className="text-xs text-neutral-400">
                        × {item.quantity}
                      </span>
                    </p>
                    <p className="font-medium text-neutral-700">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-sm text-neutral-700">
                <span>Tổng tiền</span>
                <span className="text-lg font-semibold text-neutral-900">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


