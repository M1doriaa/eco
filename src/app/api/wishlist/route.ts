import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { Product } from "@/models/Product";
import { success, failure } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireAuth();
    await connectDB();
    await user.populate("wishlist");
    return success(user.wishlist);
  } catch (error) {
    console.error("GET /api/wishlist error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể tải danh sách yêu thích", { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();
    const { productId } = await request.json();
    if (!productId) {
      return failure("Thiếu sản phẩm", { status: 400 });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return failure("Không tìm thấy sản phẩm", { status: 404 });
    }

    if (
      !user.wishlist.some(
        (wishlistItem) => wishlistItem.toString() === product._id.toString(),
      )
    ) {
      user.wishlist.push(product._id);
      await user.save();
    }

    return success({ message: "Đã thêm vào yêu thích" });
  } catch (error) {
    console.error("POST /api/wishlist error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể thêm vào yêu thích", { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return failure("Thiếu sản phẩm", { status: 400 });
    }

    user.wishlist = user.wishlist.filter(
      (item) => item.toString() !== productId,
    );
    await user.save();

    return success({ message: "Đã xóa khỏi yêu thích" });
  } catch (error) {
    console.error("DELETE /api/wishlist error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể xóa khỏi yêu thích", { status: 500 });
  }
}



