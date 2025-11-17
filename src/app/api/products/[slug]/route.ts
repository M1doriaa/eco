import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validators";
import { slugify } from "@/utils/slugify";
import { requireRole } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { slug } = await params;
    await connectDB();
    const product = await Product.findOne({ slug }).populate(
      "categories",
    );
    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }
    return success(product);
  } catch (error) {
    console.error("GET /api/products/[slug] error", error);
    return failure("Không thể tải sản phẩm", { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { slug } = await params;
    await requireRole(["admin", "manager"]);
    await connectDB();

    const body = await request.json();
    const parsed = productSchema.partial().safeParse(body);
    if (!parsed.success) {
      return failure("Dữ liệu không hợp lệ", { status: 400 });
    }

    const updateData = parsed.data;
    if (updateData.slug) {
      updateData.slug = slugify(updateData.slug);
    }

    const product = await Product.findOneAndUpdate(
      { slug },
      updateData,
      { new: true },
    );

    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }

    return success(product);
  } catch (error: unknown) {
    console.error("PATCH /api/products/[slug] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return failure((error as Error).message, {
        status: (error as { status: number }).status,
      });
    }
    return failure("Không thể cập nhật sản phẩm", { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { slug } = await params;
    await requireRole(["admin"]);
    await connectDB();

    const product = await Product.findOneAndDelete({ slug });
    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }
    return success({ message: "Đã xóa sản phẩm" });
  } catch (error: unknown) {
    console.error("DELETE /api/products/[slug] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return failure((error as Error).message, {
        status: (error as { status: number }).status,
      });
    }
    return failure("Không thể xóa sản phẩm", { status: 500 });
  }
}


