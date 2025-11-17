import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { couponSchema } from "@/lib/validators";
import { success, failure, getPagination } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-helpers";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();
    const { page, pageSize } = getPagination(request);

    const total = await Coupon.countDocuments();
    const coupons = await Coupon.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    return success({
      items: coupons,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/coupons error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tải danh sách mã giảm giá", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();

    const body = await request.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return failure("Dữ liệu không hợp lệ", { status: 400 });
    }

    const data = parsed.data;
    const existed = await Coupon.findOne({
      code: data.code.toUpperCase(),
    });

    if (existed) {
      return failure("Mã giảm giá đã tồn tại", { status: 409 });
    }

    const coupon = await Coupon.create({
      ...data,
      code: data.code.toUpperCase(),
    });

    return success(coupon, { status: 201 });
  } catch (error) {
    console.error("POST /api/coupons error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tạo mã giảm giá", { status: 500 });
  }
}



