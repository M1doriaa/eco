import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FlashSale } from "@/models/FlashSale";
import { requireRole } from "@/lib/auth-helpers";
import { success, failure, getPagination } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { page, pageSize } = getPagination(request);
    const now = new Date();

    const filter = {
      isActive: true,
      startsAt: { $lte: now },
      endsAt: { $gte: now },
    };

    const total = await FlashSale.countDocuments(filter);
    const flashSales = await FlashSale.find(filter)
      .sort({ startsAt: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate("products.product");

    return success({
      items: flashSales,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/flash-sales error", error);
    return failure("Không thể tải flash sale", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();
    const body = await request.json();
    const { title, products, startsAt, endsAt, bannerImage, description } =
      body;

    if (!title || !products?.length || !startsAt || !endsAt) {
      return failure("Thiếu thông tin flash sale", { status: 400 });
    }

    const flashSale = await FlashSale.create({
      title,
      products,
      startsAt,
      endsAt,
      bannerImage,
      description,
    });

    return success(flashSale, { status: 201 });
  } catch (error) {
    console.error("POST /api/flash-sales error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tạo flash sale", { status: 500 });
  }
}



