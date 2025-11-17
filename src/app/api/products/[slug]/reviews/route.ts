import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { requireAuth } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: { slug: string };
}

export async function GET(_request: Request, { params }: Params) {
  try {
    await connectDB();
    const product = await Product.findOne({ slug: params.slug }).select(
      "reviews rating ratingCount",
    );
    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }

    return success({
      rating: product.rating,
      ratingCount: product.ratingCount,
      reviews: product.reviews,
    });
  } catch (error) {
    console.error("GET /api/products/[slug]/reviews error", error);
    return failure("Không thể tải đánh giá", { status: 500 });
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    await connectDB();

    const { rating, comment, images } = await request.json();
    if (!rating) {
      return failure("Thiếu điểm đánh giá", { status: 400 });
    }

    const product = await Product.findOne({ slug: params.slug });
    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }

    product.reviews.push({
      user: user._id,
      rating,
      comment,
      images,
      createdAt: new Date(),
    });

    product.ratingCount += 1;
    product.rating =
      (product.rating * (product.ratingCount - 1) + rating) /
      product.ratingCount;

    await product.save();

    return success({
      rating: product.rating,
      ratingCount: product.ratingCount,
      reviews: product.reviews,
    });
  } catch (error) {
    console.error("POST /api/products/[slug]/reviews error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập trước khi đánh giá", {
        status: 401,
      });
    }
    return failure("Không thể tạo đánh giá", { status: 500 });
  }
}



