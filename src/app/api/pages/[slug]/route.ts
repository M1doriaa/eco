import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ContentPage } from "@/models/ContentPage";
import { requireRole, getCurrentUser } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: { slug: string };
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    await connectDB();
    const qs = new URL(request.url).searchParams;
    const draft = qs.get("draft") === "true";
    const user = await getCurrentUser();

    const filter: Record<string, unknown> = { slug: params.slug };
    if (!draft) {
      filter.isPublished = true;
    } else if (!user || !["admin", "manager", "staff"].includes(user.role)) {
      return failure("Không có quyền xem bản nháp", { status: 403 });
    }

    const page = await ContentPage.findOne(filter);
    if (!page) {
      return failure("Không tìm thấy trang", { status: 404 });
    }

    return success(page);
  } catch (error) {
    console.error("GET /api/pages/[slug] error", error);
    return failure("Không thể tải trang", { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const admin = await requireRole(["admin", "manager"]);
    await connectDB();
    const body = await request.json();

    const updateData = { ...body };
    if (body.title) {
      updateData.slug = slugify(body.title);
    }

    const page = await ContentPage.findOneAndUpdate(
      { slug: params.slug },
      { ...updateData, updatedBy: admin._id },
      { new: true },
    );

    if (!page) {
      return failure("Không tìm thấy trang", { status: 404 });
    }

    return success(page);
  } catch (error) {
    console.error("PATCH /api/pages/[slug] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể cập nhật trang", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin"]);
    await connectDB();

    const page = await ContentPage.findOneAndDelete({ slug: params.slug });
    if (!page) {
      return failure("Không tìm thấy trang", { status: 404 });
    }

    return success({ message: "Đã xóa trang" });
  } catch (error) {
    console.error("DELETE /api/pages/[slug] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể xóa trang", { status: 500 });
  }
}



