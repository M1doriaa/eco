"use client";

import useSWR from "swr";
import { useState } from "react";
import { apiFetch } from "@/services/api-client";
import type { Address } from "@/models/User";

const fetcher = (url: string) => apiFetch(url);

export function AddressManager() {
  const { data, mutate, isLoading } = useSWR("/api/account/addresses", fetcher);
  const [error, setError] = useState("");

  const addresses: Address[] = data?.data ?? [];

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      label: formData.get("label"),
      recipientName: formData.get("recipientName"),
      phone: formData.get("phone"),
      street: formData.get("street"),
      ward: formData.get("ward"),
      district: formData.get("district"),
      province: formData.get("province"),
      isDefault: formData.get("isDefault") === "on",
    };

    try {
      await apiFetch("/api/account/addresses", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await mutate();
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm địa chỉ.");
    }
  };

  const handleDelete = async (index: number) => {
    setError("");
    try {
      await apiFetch("/api/account/addresses", {
        method: "DELETE",
        body: JSON.stringify({ index }),
      });
      await mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa địa chỉ.");
    }
  };

  if (isLoading) {
    return <p className="text-sm text-neutral-500">Đang tải dữ liệu...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {addresses.length === 0 && (
          <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-8 text-center text-neutral-500">
            Bạn chưa có địa chỉ giao hàng nào.
          </div>
        )}
        {addresses.map((address, index) => (
          <div
            key={`${address.label}-${index}`}
            className="rounded-2xl border border-neutral-200 bg-white p-5"
          >
            <div className="flex items-center justify-between text-sm text-neutral-600">
              <div>
                <p className="text-base font-semibold text-neutral-800">
                  {address.label}
                  {address.isDefault && (
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
                      Mặc định
                    </span>
                  )}
                </p>
                <p className="mt-1 text-neutral-500">
                  {address.recipientName} • {address.phone}
                </p>
                <p className="mt-1 text-neutral-500">
                  {address.street}, {address.ward}, {address.district},{" "}
                  {address.province}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(index)}
                className="text-sm font-semibold text-rose-500 hover:text-rose-600"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
      >
        <h3 className="text-lg font-semibold text-neutral-800">
          Thêm địa chỉ mới
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Tên địa chỉ
            </label>
            <input
              name="label"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Người nhận
            </label>
            <input
              name="recipientName"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Số điện thoại
            </label>
            <input
              name="phone"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Tỉnh/Thành phố
            </label>
            <input
              name="province"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Quận/Huyện
            </label>
            <input
              name="district"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-600">
              Phường/Xã
            </label>
            <input
              name="ward"
              required
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Địa chỉ chi tiết
          </label>
          <input
            name="street"
            required
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          <input type="checkbox" name="isDefault" />
          Đặt làm địa chỉ mặc định
        </label>
        {error && (
          <p className="text-sm text-rose-500">{error}</p>
        )}
        <button
          type="submit"
          className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Lưu địa chỉ
        </button>
      </form>
    </div>
  );
}



