"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/services/api-client";
import { useSWRConfig } from "swr";
import { slugify } from "@/utils/slugify";

type UploadedImage = {
  url: string;
  name?: string;
};

type CategoryOption = {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export function ProductCreateForm() {
  const { mutate } = useSWRConfig();
  const [status, setStatus] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [categoryStatus, setCategoryStatus] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("Giày");
  const [productName, setProductName] = useState("");

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories?includeInactive=true", {
        method: "GET",
        cache: "no-store",
      });
      const json = await response.json();
      if (json?.success) {
        setCategories(json.data as CategoryOption[]);
      }
    } catch (error) {
      console.error("load categories error", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    setFiles(selectedFiles);
  };

  const uploadFile = async (file: File): Promise<UploadedImage> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/uploads", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.message ?? "Tải ảnh lên thất bại.");
    }

    const data = (await response.json()) as { url: string; name?: string };
    return { url: data.url, name: data.name };
  };

  const toggleCategory = (slug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryStatus("Vui lòng nhập tên danh mục.");
      return;
    }
    setCategoryStatus("Đang tạo danh mục...");
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.message ?? "Không thể tạo danh mục.");
      }
      await fetchCategories();
      setSelectedCategories((prev) => [...prev, json.data.slug]);
      setCategoryStatus("Đã thêm danh mục mới.");
      setNewCategoryName("");
    } catch (error) {
      setCategoryStatus(
        error instanceof Error ? error.message : "Không thể tạo danh mục.",
      );
    }
  };

  const generatedSkuPreview = useMemo(() => {
    if (!productName.trim()) return "";
    const tempSlug = slugify(productName.trim());
    const base = tempSlug.replace(/-/g, "").slice(0, 8).toUpperCase() || "SKU";
    return `${base}-XXXXXXXX`;
  }, [productName]);

  const generateSku = (name: string) => {
    const baseSlug = slugify(name);
    const base = baseSlug.replace(/-/g, "").slice(0, 8).toUpperCase() || "SKU";
    const random = Math.floor(10000000 + Math.random() * 90000000);
    return `${base}-${random}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus("");
    setUploadStatus("");
    setIsSubmitting(true);

    const formData = new FormData(formElement);
    const manualImageUrl = String(formData.get("imageUrl") ?? "").trim();
    const nameValue = String(formData.get("name") ?? "").trim();

    try {
      const uploadedImages: UploadedImage[] = [];

      if (files.length > 0) {
        setUploadStatus("Đang tải ảnh lên...");
        for (const file of files) {
          const result = await uploadFile(file);
          uploadedImages.push(result);
        }
        setUploadStatus("");
      }

      const images = uploadedImages.length
        ? uploadedImages.map((image, index) => ({
            url: image.url,
            alt: image.name ?? files[index]?.name ?? "",
            isPrimary: index === 0,
          }))
        : manualImageUrl
        ? [
            {
              url: manualImageUrl,
              alt: manualImageUrl,
              isPrimary: true,
            },
          ]
        : [
            {
              url: "/placeholder.png",
              alt: "Placeholder image",
              isPrimary: true,
            },
          ];

      const sku = generateSku(nameValue || "hangthethao");
      const payload = {
        name: nameValue,
        slug: formData.get("slug") || undefined,
        sku,
        price: Number(formData.get("price")),
        salePrice: Number(formData.get("salePrice")) || undefined,
        stock: Number(formData.get("stock")),
        categories: selectedCategories,
        images,
        description: formData.get("description") || undefined,
        shortDescription: formData.get("shortDescription") || undefined,
      };

      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setStatus(`Tạo sản phẩm thành công. SKU: ${sku}`);
      formElement.reset();
      setFiles([]);
      setPreviewUrls([]);
      setSelectedCategories([]);
      await mutate("/api/products?admin=true&pageSize=50");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không thể tạo sản phẩm.";
      if (uploadStatus) {
        setUploadStatus("");
      }
      setStatus(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-neutral-900 uppercase tracking-[0.25em]">
          Thêm sản phẩm nhanh
        </h2>
        {generatedSkuPreview && (
          <p className="text-xs text-neutral-500">
            SKU dự kiến: <span className="font-semibold text-neutral-700">{generatedSkuPreview}</span>
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-neutral-600">
            Tên sản phẩm
          </label>
          <input
            name="name"
            required
            onChange={(event) => setProductName(event.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">Slug</label>
          <input
            name="slug"
            placeholder="vd: giay-chay-pegasus"
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Giá bán (VND)
          </label>
          <input
            name="price"
            type="number"
            min={0}
            required
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Giá khuyến mãi (VND)
          </label>
          <input
            name="salePrice"
            type="number"
            min={0}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Số lượng tồn kho
          </label>
          <input
            name="stock"
            type="number"
            min={0}
            defaultValue={10}
            required
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3">
        <label className="text-sm font-medium text-neutral-600">
          Danh mục sản phẩm
        </label>
        {categories.length === 0 ? (
          <p className="text-xs text-neutral-500">
            Đang tải danh mục mặc định...
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                onClick={() => toggleCategory(category.slug)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                  selectedCategories.includes(category.slug)
                    ? "border-black bg-black text-white"
                    : "border-neutral-300 text-neutral-600 hover:border-black"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={newCategoryName}
            onChange={(event) => setNewCategoryName(event.target.value)}
            placeholder="Tên danh mục mới"
            className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="w-full rounded-full border border-neutral-900 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-900 transition hover:bg-neutral-900 hover:text-white sm:w-auto"
          >
            Thêm danh mục
          </button>
        </div>
        {categoryStatus && (
          <p className="text-xs text-neutral-500">{categoryStatus}</p>
        )}
      </div>

      <div className="grid gap-3">
        <label className="text-sm font-medium text-neutral-600">
          Mô tả ngắn
        </label>
        <textarea
          name="shortDescription"
          rows={2}
          className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          placeholder="Tóm tắt nổi bật của sản phẩm"
        />
        <label className="text-sm font-medium text-neutral-600">
          Mô tả chi tiết
        </label>
        <textarea
          name="description"
          rows={4}
          className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
          placeholder="Thông tin chi tiết, chất liệu, hướng dẫn sử dụng..."
        />
      </div>

      <div className="grid gap-3">
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Tải ảnh sản phẩm
          </label>
          <input
            type="file"
            name="images"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="mt-1 w-full rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-wide file:text-white focus:border-black focus:outline-none"
          />
        </div>
        <p className="text-xs text-neutral-500">
          Hỗ trợ định dạng JPG, PNG, WEBP, GIF. Tối đa 5MB mỗi ảnh.
        </p>
        {previewUrls.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3">
            {previewUrls.map((url, index) => (
              <div
                key={url}
                className="relative h-32 overflow-hidden rounded-2xl border border-neutral-200"
              >
                <Image
                  src={url}
                  alt={`preview-${index}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Primary
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="text-sm font-medium text-neutral-600">
          Hoặc sử dụng URL ảnh bên ngoài
        </label>
        <input
          name="imageUrl"
          placeholder="https://..."
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Ưu tiên ảnh tải lên. Nếu không chọn ảnh, hệ thống sẽ dùng URL này (nếu có).
        </p>
      </div>

      {uploadStatus && (
        <p className="text-sm font-medium text-neutral-700">{uploadStatus}</p>
      )}
      {status && <p className="text-sm font-medium text-neutral-700">{status}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-black px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-500"
      >
        {isSubmitting ? "Đang xử lý..." : "Tạo sản phẩm"}
      </button>
    </form>
  );
}


