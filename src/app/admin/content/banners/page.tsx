import { connectDB } from "@/lib/db";
import { Banner } from "@/models/Banner";
import { formatDate } from "@/utils/format";

export default async function AdminBannerPage() {
  await connectDB();
  const banners = await Banner.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-800">
          Banner & Slider
        </h1>
        <p className="text-sm text-neutral-500">
          Quản lý hình ảnh quảng cáo hiển thị trên trang chủ và danh mục.
        </p>
      </div>
      <div className="rounded-2xl border border-neutral-200">
        <table className="w-full text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Tiêu đề</th>
              <th className="px-4 py-3">Vị trí</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Hiệu lực</th>
            </tr>
          </thead>
          <tbody>
            {banners.map((banner) => (
              <tr key={banner._id.toString()} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-semibold text-neutral-800">
                  {banner.title}
                </td>
                <td className="px-4 py-3 text-center">{banner.position}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      banner.isActive
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {banner.isActive ? "Đang chạy" : "Tạm dừng"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {banner.startAt ? formatDate(banner.startAt as Date) : "Ngay lập tức"}{" "}
                  - {banner.endAt ? formatDate(banner.endAt as Date) : "Không giới hạn"}
                </td>
              </tr>
            ))}
            {banners.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={4}>
                  Chưa có banner nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}



