import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { requireRole } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";

interface Params {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();

    const body = await request.json();
    const updateData: Record<string, unknown> = { ...body };

    if (body.name) {
      updateData.slug = slugify(body.name);
    }

    const category = await Category.findByIdAndUpdate(params.id, updateData, {
      new: true,
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy danh mục" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: category });
  } catch (error: unknown) {
    console.error("PATCH /api/categories/[id] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return NextResponse.json(
        { success: false, message: (error as Error).message },
        { status: (error as { status: number }).status },
      );
    }
    return NextResponse.json(
      { success: false, message: "Không thể cập nhật danh mục" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin"]);
    await connectDB();

    const category = await Category.findByIdAndDelete(params.id);
    if (!category) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy danh mục" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, message: "Đã xóa danh mục" });
  } catch (error: unknown) {
    console.error("DELETE /api/categories/[id] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return NextResponse.json(
        { success: false, message: (error as Error).message },
        { status: (error as { status: number }).status },
      );
    }
    return NextResponse.json(
      { success: false, message: "Không thể xóa danh mục" },
      { status: 500 },
    );
  }
}



