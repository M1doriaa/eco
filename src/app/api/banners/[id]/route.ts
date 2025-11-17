import { connectDB } from "@/lib/db";
import { Banner } from "@/models/Banner";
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
    const banner = await Banner.findByIdAndUpdate(params.id, body, {
      new: true,
    });

    if (!banner) {
      return failure("Không tìm thấy banner", { status: 404 });
    }

    return success(banner);
  } catch (error) {
    console.error("PATCH /api/banners/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể cập nhật banner", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();

    const banner = await Banner.findByIdAndDelete(params.id);
    if (!banner) {
      return failure("Không tìm thấy banner", { status: 404 });
    }

    return success({ message: "Đã xóa banner" });
  } catch (error) {
    console.error("DELETE /api/banners/[id] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể xóa banner", { status: 500 });
  }
}



