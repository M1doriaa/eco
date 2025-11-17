import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductFilters } from "@/components/products/ProductFilters";
import { ProductSort } from "@/components/products/ProductSort";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import type { ProductSummary } from "@/types";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: {
    page?: string;
    search?: string;
    category?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  };
}

export const metadata: Metadata = {
  title: "Danh sách sản phẩm | Next Commerce",
  description:
    "Khám phá kho sản phẩm phong phú với bộ lọc mạnh mẽ, hỗ trợ tìm kiếm nâng cao và bộ sắp xếp linh hoạt.",
};

function buildFilter(params: ProductsPageProps["searchParams"], categoryId?: string) {
  const filter: Record<string, unknown> = { status: "published" };

  if (params.search) {
    filter.$text = { $search: params.search };
  }

  if (categoryId) {
    filter.categories = categoryId;
  }

  const priceConditions: Record<string, number> = {};
  if (params.minPrice) {
    priceConditions.$gte = Number.parseFloat(params.minPrice);
  }
  if (params.maxPrice) {
    priceConditions.$lte = Number.parseFloat(params.maxPrice);
  }
  if (Object.keys(priceConditions).length > 0) {
    filter.price = priceConditions;
  }

  return filter;
}

function buildSort(sort?: string) {
  switch (sort) {
    case "price_asc":
      return { salePrice: 1, price: 1 };
    case "price_desc":
      return { salePrice: -1, price: -1 };
    case "best_seller":
      return { ratingCount: -1, rating: -1 };
    case "rating":
      return { rating: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await connectDB();

  const page = Number.parseInt(searchParams.page ?? "1", 10);
  const pageSize = 12;

  let categoryId: string | undefined;
  if (searchParams.category) {
    const category = await Category.findOne({ slug: searchParams.category });
    categoryId = category?._id.toString();
  }

  const filter = buildFilter(searchParams, categoryId);
  const sort = buildSort(searchParams.sort);

  const [productsRaw, total] = await Promise.all([
    Product.find(filter)
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate("categories")
      .lean(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  const products: ProductSummary[] = productsRaw.map((product) => ({
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    price: product.price,
    salePrice: product.salePrice ?? undefined,
    stock: product.stock,
    images: product.images ?? [],
    featured: product.featured,
    isFlashSale: product.isFlashSale,
    flashSaleEndsAt: product.flashSaleEndsAt
      ? product.flashSaleEndsAt.toString()
      : undefined,
    rating: product.rating ?? 0,
    ratingCount: product.ratingCount ?? 0,
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Sản phẩm" },
          ]}
        />
        <ProductFilters />
      </div>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-800">Sản phẩm</h1>
            <p className="text-sm text-neutral-500">
              {total} sản phẩm phù hợp với tiêu chí tìm kiếm của bạn.
            </p>
          </div>
          <ProductSort />
        </div>

        <ProductGrid products={products} emptyText="Không có sản phẩm nào phù hợp." />

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            {Array.from({ length: totalPages }).map((_, index) => (
              <Link
                key={index}
                href={{
                  pathname: "/products",
                  query: { ...searchParams, page: String(index + 1) },
                }}
                className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold transition ${
                  page === index + 1
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-neutral-200 text-neutral-600 hover:border-emerald-500 hover:text-emerald-600"
                }`}
              >
                {index + 1}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


