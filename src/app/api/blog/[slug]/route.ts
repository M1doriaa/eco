import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { requireRole } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: { slug: string };
}

export async function GET(_request: Request, { params }: Params) {
  try {
    await connectDB();
    const post = await BlogPost.findOne({
      slug: params.slug,
      isPublished: true,
    }).populate("author", "name email");

    if (!post) {
      return failure("Không tìm thấy bài viết", { status: 404 });
    }

    return success(post);
  } catch (error) {
    console.error("GET /api/blog/[slug] error", error);
    return failure("Không thể tải bài viết", { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();
    const body = await request.json();

    const updateData = { ...body };
    if (body.title) {
      updateData.slug = slugify(body.title);
    }
    if (body.isPublished && !body.publishedAt) {
      updateData.publishedAt = new Date();
    }

    const post = await BlogPost.findOneAndUpdate(
      { slug: params.slug },
      updateData,
      { new: true },
    );

    if (!post) {
      return failure("Không tìm thấy bài viết", { status: 404 });
    }

    return success(post);
  } catch (error) {
    console.error("PATCH /api/blog/[slug] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể cập nhật bài viết", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireRole(["admin"]);
    await connectDB();
    const post = await BlogPost.findOneAndDelete({ slug: params.slug });

    if (!post) {
      return failure("Không tìm thấy bài viết", { status: 404 });
    }

    return success({ message: "Đã xóa bài viết" });
  } catch (error) {
    console.error("DELETE /api/blog/[slug] error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể xóa bài viết", { status: 500 });
  }
}


