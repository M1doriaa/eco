"use client";

import { useState } from "react";
import { apiFetch } from "@/services/api-client";
import { useRouter } from "next/navigation";

export function PageCreateForm() {
  const router = useRouter();
  const [status, setStatus] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      title: formData.get("title"),
      content: formData.get("content"),
      type: formData.get("type") ?? "custom",
      isPublished: formData.get("isPublished") === "on",
      metaTitle: formData.get("metaTitle") ?? undefined,
      metaDescription: formData.get("metaDescription") ?? undefined,
    };

    try {
      await apiFetch("/api/pages", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("Tạo trang thành công.");
      setTimeout(() => router.push("/admin/content/pages"), 800);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Không thể tạo trang.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <label className="text-sm font-medium text-neutral-600">Tiêu đề</label>
        <input
          name="title"
          required
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">
          Loại trang
        </label>
        <select
          name="type"
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          <option value="custom">Tùy chỉnh</option>
          <option value="about">Giới thiệu</option>
          <option value="contact">Liên hệ</option>
          <option value="privacy">Chính sách bảo mật</option>
          <option value="terms">Điều khoản dịch vụ</option>
          <option value="shipping">Chính sách giao hàng</option>
          <option value="return">Đổi trả</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">
          Nội dung (HTML)
        </label>
        <textarea
          name="content"
          rows={8}
          required
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Meta Title
          </label>
          <input
            name="metaTitle"
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Meta Description
          </label>
          <input
            name="metaDescription"
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-neutral-600">
        <input type="checkbox" name="isPublished" defaultChecked />
        Xuất bản ngay
      </label>
      {status && (
        <p className="text-sm text-emerald-600">{status}</p>
      )}
      <button
        type="submit"
        className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
      >
        Lưu trang
      </button>
    </form>
  );
}



