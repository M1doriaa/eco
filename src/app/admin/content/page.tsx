import Link from "next/link";

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-800">
          Quản lý nội dung
        </h1>
        <p className="text-sm text-neutral-500">
          Soạn thảo trang tĩnh, bài viết blog và quản lý banner hiển thị trên
          website.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/admin/content/pages"
          className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition hover:-translate-y-1 hover:shadow-lg"
        >
          <h2 className="text-lg font-semibold text-neutral-800">
            Trang tĩnh (CMS)
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Quản lý các trang giới thiệu, chính sách và nội dung tĩnh khác.
          </p>
        </Link>
        <Link
          href="/admin/content/blog"
          className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition hover:-translate-y-1 hover:shadow-lg"
        >
          <h2 className="text-lg font-semibold text-neutral-800">
            Bài viết Blog
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Cập nhật tin tức, chiến lược marketing và hướng dẫn vận hành.
          </p>
        </Link>
        <Link
          href="/admin/content/banners"
          className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition hover:-translate-y-1 hover:shadow-lg"
        >
          <h2 className="text-lg font-semibold text-neutral-800">
            Banner & Slider
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Quản lý hình ảnh quảng cáo trên trang chủ và trang danh mục.
          </p>
        </Link>
      </div>
    </div>
  );
}



