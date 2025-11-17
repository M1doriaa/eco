import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { requireRole } from "@/lib/auth-helpers";
import { slugify } from "@/utils/slugify";

const DEFAULT_CATEGORIES = [
  {
    name: "Giày",
    slug: "giay",
    description: "Giày thể thao hiệu suất cao",
  },
  {
    name: "Đồ thể thao Nam",
    slug: "do-the-thao-nam",
    description: "Trang phục và phụ kiện cho nam giới",
  },
  {
    name: "Đồ thể thao Nữ",
    slug: "do-the-thao-nu",
    description: "Trang phục và phụ kiện cho nữ giới",
  },
];

async function ensureDefaultCategories() {
  for (const category of DEFAULT_CATEGORIES) {
    const normalizedSlug = slugify(category.slug ?? category.name);
    const existing = await Category.findOne({ slug: normalizedSlug });
    if (!existing) {
      await Category.create({
        ...category,
        slug: normalizedSlug,
        isActive: true,
      });
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    await ensureDefaultCategories();

    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const filter: Record<string, unknown> = {};
    if (!includeInactive) {
      filter.isActive = true;
    }

    const categories = await Category.find(filter).sort({ name: 1 });
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error("GET /api/categories error", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách danh mục" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();

    const body = await request.json();
    const { name, description, parent, bannerImage, metaTitle, metaDescription } =
      body;

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Tên danh mục là bắt buộc" },
        { status: 400 },
      );
    }

    const slug = slugify(name);
    const existed = await Category.findOne({ slug });
    if (existed) {
      return NextResponse.json(
        { success: false, message: "Danh mục đã tồn tại" },
        { status: 409 },
      );
    }

    const category = await Category.create({
      name,
      slug,
      description,
      parent: parent || undefined,
      bannerImage,
      metaTitle,
      metaDescription,
      isActive: true,
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/categories error", error);
    if (error && typeof error === "object" && "status" in error) {
      return NextResponse.json(
        { success: false, message: (error as Error).message },
        { status: (error as { status: number }).status },
      );
    }
    return NextResponse.json(
      { success: false, message: "Không thể tạo danh_mục" },
      { status: 500 },
    );
  }
}


