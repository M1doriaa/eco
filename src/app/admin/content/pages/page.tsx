import Link from "next/link";
import { connectDB } from "@/lib/db";
import { ContentPage } from "@/models/ContentPage";
import { formatDate } from "@/utils/format";

export default async function AdminPagesManager() {
  await connectDB();
  const pages = await ContentPage.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-800">
            Trang tĩnh (CMS)
          </h1>
          <p className="text-sm text-neutral-500">
            Quản lý nội dung các trang chính sách, giới thiệu và hỗ trợ khách hàng.
          </p>
        </div>
        <Link
          href="/admin/content/pages/new"
          className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Tạo trang mới
        </Link>
      </div>
      <div className="rounded-2xl border border-neutral-200">
        <table className="w-full text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Tiêu đề</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Cập nhật</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((page) => (
              <tr key={page._id.toString()} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-semibold text-neutral-800">
                  {page.title}
                </td>
                <td className="px-4 py-3 text-center">{page.slug}</td>
                <td className="px-4 py-3 text-center">{page.type}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      page.isPublished
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {page.isPublished ? "Đã xuất bản" : "Bản nháp"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {formatDate(page.updatedAt as Date)}
                </td>
              </tr>
            ))}
            {pages.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={5}>
                  Chưa có trang nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}



