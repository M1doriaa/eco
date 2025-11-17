import Link from "next/link";
import { PageCreateForm } from "@/components/admin/PageCreateForm";

export default function AdminCreatePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-800">
            Tạo trang tĩnh mới
          </h1>
          <p className="text-sm text-neutral-500">
            Sử dụng trình soạn thảo HTML để thiết lập nội dung cho trang.
          </p>
        </div>
        <Link
          href="/admin/content/pages"
          className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 transition hover:border-emerald-500 hover:text-emerald-600"
        >
          Quay lại danh sách
        </Link>
      </div>
      <PageCreateForm />
    </div>
  );
}



