"use client";

import { useState } from "react";
import { apiFetch } from "@/services/api-client";
import { useRouter } from "next/navigation";

export function BlogCreateForm() {
  const router = useRouter();
  const [status, setStatus] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      title: formData.get("title"),
      content: formData.get("content"),
      excerpt: formData.get("excerpt"),
      coverImage: formData.get("coverImage"),
      tags: (formData.get("tags") as string)
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      isPublished: formData.get("isPublished") === "on",
    };

    try {
      await apiFetch("/api/blog", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("Đăng bài thành công.");
      setTimeout(() => router.push("/admin/content/blog"), 800);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Không thể đăng bài.",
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
          Tóm tắt ngắn
        </label>
        <textarea
          name="excerpt"
          rows={2}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">
          Nội dung (HTML)
        </label>
        <textarea
          name="content"
          rows={10}
          required
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Ảnh đại diện (URL)
          </label>
          <input
            name="coverImage"
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Thẻ (phân cách bởi dấu phẩy)
          </label>
          <input
            name="tags"
            placeholder="marketing, seo, bán hàng"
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
        Đăng bài
      </button>
    </form>
  );
}



