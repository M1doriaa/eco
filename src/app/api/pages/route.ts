import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ContentPage } from "@/models/ContentPage";
import { requireRole } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";
import { success, failure, getPagination } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();

    const { page, pageSize } = getPagination(request);
    const qs = new URL(request.url).searchParams;
    const type = qs.get("type");

    const filter: Record<string, unknown> = {};
    if (type) {
      filter.type = type;
    }

    const total = await ContentPage.countDocuments(filter);
    const pages = await ContentPage.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    return success({
      items: pages,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/pages error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tải danh sách trang", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireRole(["admin", "manager"]);
    await connectDB();

    const { title, content, type, isPublished, metaTitle, metaDescription } =
      await request.json();

    if (!title || !content) {
      return failure("Thiếu tiêu đề hoặc nội dung", { status: 400 });
    }

    const slug = slugify(title);

    const existed = await ContentPage.findOne({ slug });
    if (existed) {
      return failure("Trang đã tồn tại", { status: 409 });
    }

    const page = await ContentPage.create({
      title,
      content,
      type: type ?? "custom",
      isPublished: isPublished ?? true,
      metaTitle,
      metaDescription,
      slug,
      createdBy: admin._id,
      updatedBy: admin._id,
    });

    return success(page, { status: 201 });
  } catch (error) {
    console.error("POST /api/pages error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tạo trang", { status: 500 });
  }
}



