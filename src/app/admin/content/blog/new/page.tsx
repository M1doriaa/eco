import Link from "next/link";
import { BlogCreateForm } from "@/components/admin/BlogCreateForm";

export default function AdminCreateBlogPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-800">
            Viết bài blog mới
          </h1>
          <p className="text-sm text-neutral-500">
            Chia sẻ kiến thức, kinh nghiệm và chiến lược để hỗ trợ nhà bán hàng.
          </p>
        </div>
        <Link
          href="/admin/content/blog"
          className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 transition hover:border-emerald-500 hover:text-emerald-600"
        >
          Quay lại danh sách
        </Link>
      </div>
      <BlogCreateForm />
    </div>
  );
}



