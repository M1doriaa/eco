"use client";

import useSWR from "swr";
import { apiFetch } from "@/services/api-client";
import { formatCurrency, formatDate } from "@/utils/format";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import type { OrderDto } from "@/types";

const fetcher = (url: string) => apiFetch(url);

export function OrderTable() {
  const { data, mutate, isLoading } = useSWR(
    "/api/orders?page=1&pageSize=50",
    fetcher,
  );

  const handleStatusChange = async (id: string, status: string) => {
    await apiFetch(`/api/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await mutate();
  };

  if (isLoading) {
    return <p className="text-sm text-neutral-500">Đang tải đơn hàng...</p>;
  }

  type OrderApi = {
    _id: string;
    code: string;
    createdAt: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    total: number;
    items: OrderDto["items"];
    shippingAddress: OrderDto["shippingAddress"];
  };

  const orders: OrderDto[] = (data?.data?.items ?? []).map((order: OrderApi) => ({
    _id: order._id,
    code: order.code,
    createdAt: order.createdAt,
    status: order.status as OrderDto["status"],
    paymentMethod: order.paymentMethod as OrderDto["paymentMethod"],
    paymentStatus: order.paymentStatus as OrderDto["paymentStatus"],
    total: order.total,
    items: order.items,
    shippingAddress: order.shippingAddress,
  }));

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200">
      <table className="w-full min-w-[680px] text-sm text-neutral-600">
        <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
          <tr>
            <th className="px-4 py-3 text-left">Mã đơn</th>
            <th className="px-4 py-3">Ngày tạo</th>
            <th className="px-4 py-3">Khách hàng</th>
            <th className="px-4 py-3">Tổng tiền</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3 text-right">Cập nhật</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id} className="border-t border-neutral-100">
              <td className="px-4 py-3 font-semibold text-neutral-800">
                {order.code}
              </td>
              <td className="px-4 py-3 text-center">
                {formatDate(order.createdAt)}
              </td>
              <td className="px-4 py-3 text-center">
                {order.shippingAddress.recipientName}
              </td>
              <td className="px-4 py-3 text-center font-semibold text-neutral-800">
                {formatCurrency(order.total)}
              </td>
              <td className="px-4 py-3 text-center">
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600">
                  {ORDER_STATUS_LABELS[order.status] ?? order.status}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <select
                  defaultValue={order.status}
                  onChange={(event) =>
                    handleStatusChange(order._id, event.target.value)
                  }
                  className="rounded-full border border-neutral-200 px-3 py-1 text-xs focus:border-emerald-500 focus:outline-none"
                >
                  {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-neutral-500">
                Chưa có đơn hàng nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}


