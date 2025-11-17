"use client";

import useSWR from "swr";
import { useState } from "react";
import { apiFetch } from "@/services/api-client";

const fetcher = (url: string) => apiFetch(url);

export function ProfileForm() {
  const { data, mutate } = useSWR("/api/account/profile", fetcher);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const user = data?.data;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("idle");
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      marketingOptIn: formData.get("marketingOptIn") === "on",
    };

    try {
      await apiFetch("/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setStatus("success");
      await mutate();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Không thể cập nhật.");
    }
  };

  if (!user) {
    return <p className="text-sm text-neutral-500">Đang tải thông tin...</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <label className="text-sm font-medium text-neutral-600">Họ và tên</label>
        <input
          name="name"
          defaultValue={user.name}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">E-mail</label>
        <input
          value={user.email}
          disabled
          className="mt-1 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-500"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">
          Số điện thoại
        </label>
        <input
          name="phone"
          defaultValue={user.phone}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-neutral-600">
        <input
          type="checkbox"
          name="marketingOptIn"
          defaultChecked={user.marketingOptIn}
        />
        Nhận email khuyến mãi và bản tin từ Next Commerce
      </label>
      {status === "success" && (
        <p className="text-sm text-emerald-600">Cập nhật thành công.</p>
      )}
      {status === "error" && <p className="text-sm text-rose-500">{error}</p>}
      <button
        type="submit"
        className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
      >
        Lưu thay đổi
      </button>
    </form>
  );
}



