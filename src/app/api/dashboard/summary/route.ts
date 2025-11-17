import { connectDB } from "@/lib/db";
import { requireRole } from "@/lib/auth-helpers";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { Product } from "@/models/Product";
import { success, failure } from "@/lib/api-response";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

export async function GET() {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();

    const now = new Date();
    const [ordersToday, ordersWeek, ordersMonth] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfDay(now) } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfWeek(now, { weekStartsOn: 1 }) } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth(now) } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
    ]);

    const [orderCount, customerCount] = await Promise.all([
      Order.countDocuments({
        createdAt: { $gte: startOfMonth(now) },
      }),
      User.countDocuments(),
    ]);

    const bestSellingProducts = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          quantity: { $sum: "$items.quantity" },
          amount: { $sum: "$items.price" },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $project: {
          productId: "$product._id",
          name: "$product.name",
          quantity: 1,
          amount: 1,
        },
      },
    ]);

    const lowStockProducts = await Product.find({
      stock: { $lte: 10 },
      status: "published",
    })
      .select("name stock")
      .limit(5);

    return success({
      revenueToday: ordersToday[0]?.total ?? 0,
      revenueThisWeek: ordersWeek[0]?.total ?? 0,
      revenueThisMonth: ordersMonth[0]?.total ?? 0,
      orderCount,
      customerCount,
      bestSellingProducts,
      lowStockProducts,
    });
  } catch (error) {
    console.error("GET /api/dashboard/summary error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tải dữ liệu tổng quan", { status: 500 });
  }
}



