import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { Product } from "@/models/Product";
import { formatCurrency } from "@/utils/format";
import { startOfDay, startOfMonth, startOfWeek } from "date-fns";

export default async function AdminDashboardPage() {
  await connectDB();
  const now = new Date();

  const [ordersToday, ordersWeek, ordersMonth, orderCount, userCount, lowStock] =
    await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfDay(now) } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfWeek(now, { weekStartsOn: 1 }) },
          },
        },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth(now) } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfMonth(now) } }),
      User.countDocuments(),
      Product.find({ stock: { $lte: 10 }, status: "published" })
        .select("name stock")
        .limit(5)
        .lean(),
    ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-800">
        Tổng quan hệ thống
      </h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Doanh thu hôm nay
          </p>
          <p className="mt-3 text-2xl font-semibold text-neutral-800">
            {formatCurrency(ordersToday[0]?.total ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Doanh thu tuần này
          </p>
          <p className="mt-3 text-2xl font-semibold text-neutral-800">
            {formatCurrency(ordersWeek[0]?.total ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Doanh thu tháng này
          </p>
          <p className="mt-3 text-2xl font-semibold text-neutral-800">
            {formatCurrency(ordersMonth[0]?.total ?? 0)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 p-5">
          <h2 className="text-lg font-semibold text-neutral-800">
            Trạng thái đơn hàng
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Tổng số đơn hàng trong tháng: {orderCount}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5">
          <h2 className="text-lg font-semibold text-neutral-800">
            Khách hàng
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Tổng số khách hàng: {userCount}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-semibold text-neutral-800">
          Sản phẩm tồn kho thấp
        </h2>
        <ul className="mt-4 space-y-2 text-sm text-neutral-600">
          {lowStock.length === 0 && (
            <li>Không có sản phẩm nào dưới ngưỡng cảnh báo.</li>
          )}
          {lowStock.map((product) => (
            <li
              key={product._id.toString()}
              className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2"
            >
              <span>{product.name}</span>
              <span className="font-semibold text-rose-500">
                {product.stock} sản phẩm
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}



