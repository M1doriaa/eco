import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { requireRole, getCurrentUser } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";
import { success, failure, getPagination } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { page, pageSize } = getPagination(request);
    const qs = new URL(request.url).searchParams;
    const tag = qs.get("tag");
    const draft = qs.get("draft") === "true";
    const user = await getCurrentUser();

    const filter: Record<string, unknown> = {};
    if (tag) {
      filter.tags = tag;
    }

    if (!draft || !user || !["admin", "manager", "staff"].includes(user.role)) {
      filter.isPublished = true;
    }

    const total = await BlogPost.countDocuments(filter);
    const posts = await BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate("author", "name email");

    return success({
      items: posts,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/blog error", error);
    return failure("Không thể tải bài viết", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireRole(["admin", "manager", "staff"]);
    await connectDB();
    const { title, content, excerpt, tags, coverImage, isPublished, metaTitle, metaDescription } =
      await request.json();

    if (!title || !content) {
      return failure("Thiếu tiêu đề hoặc nội dung", { status: 400 });
    }

    const slug = slugify(title);
    const existed = await BlogPost.findOne({ slug });
    if (existed) {
      return failure("Bài viết đã tồn tại", { status: 409 });
    }

    const now = new Date();
    const post = await BlogPost.create({
      title,
      slug,
      content,
      excerpt,
      tags,
      coverImage,
      isPublished: isPublished ?? false,
      publishedAt: isPublished ? now : undefined,
      metaTitle,
      metaDescription,
      author: admin._id,
    });

    return success(post, { status: 201 });
  } catch (error) {
    console.error("POST /api/blog error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tạo bài viết", { status: 500 });
  }
}



