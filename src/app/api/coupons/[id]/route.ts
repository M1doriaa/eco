import { connectDB } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { requireRole } from "@/lib/auth-helpers";
import { couponSchema } from "@/lib/validators";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();
    const body = await request.json();
    const parsed = couponSchema.partial().safeParse(body);

    if (!parsed.success) {
      return failure("Dữ liệu không hợp lệ", { status: 400 });
    }

    const updateData = parsed.data;
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }

    const coupon = await Coupon.findByIdAndUpdate(params.id, updateData, {
      new: true,
    });

    if (!coupon) {
      return failure("Không tìm thấy mã giảm giá", { status: 404 });
    }

    return success(coupon);
  } catch (error) {
    console.error("PATCH /api/coupons/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể cập nhật mã giảm giá", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin"]);
    await connectDB();

    const coupon = await Coupon.findByIdAndDelete(params.id);
    if (!coupon) {
      return failure("Không tìm thấy mã giảm giá", { status: 404 });
    }

    return success({ message: "Đã xóa mã giảm giá" });
  } catch (error) {
    console.error("DELETE /api/coupons/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể xóa mã giảm giá", { status: 500 });
  }
}



