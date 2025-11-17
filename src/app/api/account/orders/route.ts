import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { Order } from "@/models/Order";
import { success, failure, getPagination } from "@/lib/api-response";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();
    const { page, pageSize } = getPagination(request);

    const total = await Order.countDocuments({ user: user._id });
    const orders = await Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    return success({
      items: orders,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/account/orders error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể tải đơn hàng", { status: 500 });
  }
}



