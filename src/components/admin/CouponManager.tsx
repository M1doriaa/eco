"use client";

import useSWR from "swr";
import { useState } from "react";
import { apiFetch } from "@/services/api-client";
import { formatDate } from "@/utils/format";
import type { CouponDto } from "@/types";

const fetcher = (url: string) => apiFetch(url);

export function CouponManager() {
  const { data, mutate } = useSWR("/api/coupons?page=1&pageSize=50", fetcher);
  const [status, setStatus] = useState("");

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      code: formData.get("code"),
      discountType: formData.get("discountType"),
      discountValue: Number(formData.get("discountValue")),
      minimumOrderValue: Number(formData.get("minimumOrderValue")) || undefined,
      startAt: formData.get("startAt") || undefined,
      endAt: formData.get("endAt") || undefined,
    };

    try {
      await apiFetch("/api/coupons", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("Tạo mã giảm giá thành công.");
      event.currentTarget.reset();
      await mutate();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Không thể tạo mã giảm giá.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa mã giảm giá này?")) return;
    await apiFetch(`/api/coupons/${id}`, { method: "DELETE" });
    await mutate();
  };

  type CouponApi = {
    _id: string;
    code: string;
    discountType: string;
    discountValue: number;
    minimumOrderValue?: number;
    startAt?: string;
    endAt?: string;
    isActive: boolean;
  };

  const coupons: CouponDto[] = (data?.data?.items ?? []).map((coupon: CouponApi) => ({
    _id: coupon._id,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    minimumOrderValue: coupon.minimumOrderValue ?? undefined,
    startAt: coupon.startAt ?? undefined,
    endAt: coupon.endAt ?? undefined,
    isActive: coupon.isActive,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
      >
        <h2 className="text-lg font-semibold text-neutral-800">
          Tạo mã giảm giá
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Mã giảm giá
            </label>
            <input
              name="code"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Loại giảm
            </label>
            <select
              name="discountType"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="percentage">Phần trăm</option>
              <option value="fixed_amount">Số tiền</option>
              <option value="free_shipping">Miễn phí vận chuyển</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Giá trị giảm
            </label>
            <input
              name="discountValue"
              type="number"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Đơn hàng tối thiểu
            </label>
            <input
              name="minimumOrderValue"
              type="number"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Ngày bắt đầu
            </label>
            <input
              type="datetime-local"
              name="startAt"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Ngày kết thúc
            </label>
            <input
              type="datetime-local"
              name="endAt"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
        {status && (
          <p className="text-sm text-emerald-600">{status}</p>
        )}
        <button
          type="submit"
          className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Tạo mã
        </button>
      </form>

      <div className="rounded-2xl border border-neutral-200">
        <table className="w-full text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Mã</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3">Giá trị</th>
              <th className="px-4 py-3">Hiệu lực</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon._id} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-semibold">{coupon.code}</td>
                <td className="px-4 py-3 text-center">{coupon.discountType}</td>
                <td className="px-4 py-3 text-center">{coupon.discountValue}</td>
                <td className="px-4 py-3 text-center">
                  {coupon.startAt ? formatDate(coupon.startAt) : "Ngay lập tức"}{" "}
                  -{" "}
                  {coupon.endAt ? formatDate(coupon.endAt) : "Không giới hạn"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(coupon._id)}
                    className="text-sm font-semibold text-rose-500 hover:text-rose-600"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={5}>
                  Chưa có mã giảm giá nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


