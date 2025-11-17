import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { productSchema } from "@/lib/validators";
import { slugify } from "@/utils/slugify";
import { success, failure, getPagination } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-helpers";

function generateSkuFromName(name: string, slug: string) {
  const base = slug.replace(/-/g, "").slice(0, 8).toUpperCase() || "SKU";
  const random = Math.floor(10000000 + Math.random() * 90000000);
  return `${base}-${random}`;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const { page, pageSize } = getPagination(request);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort");
    const flashSale = searchParams.get("flashSale");
    const adminView = searchParams.get("admin") === "true";

    const filter: Record<string, unknown> = {};

    if (!adminView) {
      filter.status = "published";
    }

    if (category) {
      const targetCategory = await Category.findOne({ slug: category });
      if (targetCategory) {
        filter.categories = targetCategory._id;
      } else {
        return success({
          items: [],
          pagination: {
            total: 0,
            page,
            pageSize,
          },
        });
      }
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price = {
          ...filter.price,
          $gte: Number.parseFloat(minPrice),
        };
      }

      if (maxPrice) {
        filter.price = {
          ...filter.price,
          $lte: Number.parseFloat(maxPrice),
        };
      }
    }

    if (flashSale === "true") {
      filter.isFlashSale = true;
    }

    const query = Product.find(filter).populate("categories");

    switch (sort) {
      case "price_asc":
        query.sort({ salePrice: 1, price: 1 });
        break;
      case "price_desc":
        query.sort({ salePrice: -1, price: -1 });
        break;
      case "rating":
        query.sort({ rating: -1, ratingCount: -1 });
        break;
      case "newest":
        query.sort({ createdAt: -1 });
        break;
      case "best_seller":
        query.sort({ ratingCount: -1, rating: -1 });
        break;
      default:
        query.sort({ createdAt: -1 });
        break;
    }

    const total = await Product.countDocuments(filter);
    const items = await query.skip((page - 1) * pageSize).limit(pageSize);

    return success({
      items,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/products error", error);
    return failure("Không thể tải danh sách sản phẩm", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "manager"]);
    await connectDB();

    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      return failure("Dữ liệu không hợp lệ", {
        status: 400,
        errors: Object.fromEntries(
          Object.entries(errors).map(([key, value]) => [key, value?.join(", ")]),
        ),
      });
    }

    const data = parsed.data;
    const slug = slugify(data.slug || data.name);
    const normalizedSkuInput = typeof data.sku === "string" ? data.sku.trim() : "";
    const sku = normalizedSkuInput || generateSkuFromName(data.name, slug);

    const productExists = await Product.findOne({ $or: [{ slug }, { sku }] });
    if (productExists) {
      return failure("SKU hoặc slug đã tồn tại", { status: 409 });
    }

    const categoryIds: Array<typeof Category.prototype._id> = [];
    if (data.categories?.length) {
      for (const categoryEntry of data.categories) {
        if (!categoryEntry) continue;
        const slugCandidate = slugify(categoryEntry);
        let category = await Category.findOne({ slug: slugCandidate });
        if (!category) {
          category = await Category.create({ name: categoryEntry, slug: slugCandidate });
        }
        categoryIds.push(category._id);
      }
    }

    const productPayload = { ...data } as Record<string, unknown>;
    delete productPayload.categories;
    delete productPayload.slug;
    delete productPayload.sku;

    const newProduct = await Product.create({
      ...productPayload,
      status: productPayload.status ?? "published",
      slug,
      sku,
      categories: categoryIds,
    });

    return success(newProduct, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/products error", error);
    if (error && typeof error === "object" && "status" in error) {
      return failure((error as Error).message, {
        status: (error as { status: number }).status,
      });
    }
    return failure("Không thể tạo sản phẩm", { status: 500 });
  }
}


