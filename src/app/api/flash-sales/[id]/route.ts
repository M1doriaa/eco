import { connectDB } from "@/lib/db";
import { FlashSale } from "@/models/FlashSale";
import { requireRole } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();
    const body = await request.json();
    const flashSale = await FlashSale.findByIdAndUpdate(params.id, body, {
      new: true,
    });

    if (!flashSale) {
      return failure("Không tìm thấy flash sale", { status: 404 });
    }

    return success(flashSale);
  } catch (error) {
    console.error("PATCH /api/flash-sales/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể cập nhật flash sale", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();
    const flashSale = await FlashSale.findByIdAndDelete(params.id);

    if (!flashSale) {
      return failure("Không tìm thấy flash sale", { status: 404 });
    }

    return success({ message: "Đã xóa flash sale" });
  } catch (error) {
    console.error("DELETE /api/flash-sales/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể xóa flash sale", { status: 500 });
  }
}



