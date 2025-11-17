import { connectDB } from "@/lib/db";
import { Banner } from "@/models/Banner";
import { requireRole } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const banners = await Banner.find({ isActive: true }).sort({
      position: 1,
      createdAt: -1,
    });
    return success(banners);
  } catch (error) {
    console.error("GET /api/banners error", error);
    return failure("Không thể tải banner", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();
    const body = await request.json();

    if (!body.title || !body.imageUrl) {
      return failure("Thiếu tiêu đề hoặc ảnh banner", { status: 400 });
    }

    const banner = await Banner.create(body);
    return success(banner, { status: 201 });
  } catch (error) {
    console.error("POST /api/banners error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tạo banner", { status: 500 });
  }
}



