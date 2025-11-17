import Link from "next/link";
import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { formatDate } from "@/utils/format";

export default async function AdminBlogManager() {
  await connectDB();
  const posts = await BlogPost.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-800">
            Quản lý bài viết
          </h1>
          <p className="text-sm text-neutral-500">
            Đăng tải và chỉnh sửa các bài viết chia sẻ kiến thức, chiến lược marketing.
          </p>
        </div>
        <Link
          href="/admin/content/blog/new"
          className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Viết bài mới
        </Link>
      </div>
      <div className="rounded-2xl border border-neutral-200">
        <table className="w-full text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Tiêu đề</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày đăng</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post._id.toString()} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-semibold text-neutral-800">
                  {post.title}
                </td>
                <td className="px-4 py-3 text-center">{post.slug}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      post.isPublished
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {post.isPublished ? "Đã xuất bản" : "Bản nháp"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {post.publishedAt ? formatDate(post.publishedAt as Date) : "-"}
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={4}>
                  Chưa có bài viết nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}



