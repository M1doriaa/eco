import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import { FlashSale } from "@/models/FlashSale";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatCurrency, formatDate } from "@/utils/format";
import type { FlashSaleProduct, ProductSummary } from "@/types";

type ProductDoc = {
  _id: { toString(): string };
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice?: number;
  stock: number;
  images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
  featured?: boolean;
  isFlashSale?: boolean;
  flashSaleEndsAt?: Date;
  rating?: number;
  ratingCount?: number;
};

type FlashSaleDoc = {
  _id: { toString(): string };
  title: string;
  description?: string;
  products: Array<{
    product: ProductDoc;
    flashPrice: number;
    stock?: number;
  }>;
  startsAt: Date;
  endsAt: Date;
};

export default async function FlashSalePage() {
  await connectDB();
  const now = new Date();
  const flashSalesData = (await FlashSale.find({
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gte: now },
  })
    .populate("products.product")
    .sort({ startsAt: 1 })
    .lean()) as unknown as FlashSaleDoc[];

  const mapProduct = (product: ProductDoc): ProductSummary => ({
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
  });

  const flashSales: Array<{
    _id: string;
    title: string;
    description?: string;
    products: FlashSaleProduct[];
    startsAt: Date;
    endsAt: Date;
  }> = flashSalesData.map((sale) => ({
    ...sale,
    _id: sale._id.toString(),
    products: sale.products.map(
      (item): FlashSaleProduct => ({
        product: mapProduct(item.product),
        flashPrice: item.flashPrice,
        stock: item.stock,
      }),
    ),
    startsAt: sale.startsAt,
    endsAt: sale.endsAt,
  }));

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Flash Sale" },
        ]}
      />
      <h1 className="text-3xl font-semibold text-neutral-800">
        Flash Sale đang diễn ra
      </h1>
      <p className="text-sm text-neutral-500">
        Những sản phẩm tốt nhất với mức giá ưu đãi trong thời gian có hạn. Nhanh
        tay mua sắm trước khi chương trình kết thúc!
      </p>
      <div className="space-y-8">
        {flashSales.length === 0 && (
          <div className="rounded-3xl border border-dashed border-neutral-200 bg-neutral-50 p-10 text-center text-neutral-500">
            Hiện chưa có chương trình Flash Sale nào. Hãy quay lại sau nhé!
          </div>
        )}
        {flashSales.map((sale) => (
          <section
            key={sale._id.toString()}
            className="rounded-3xl border border-rose-200 bg-rose-50 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-rose-600">
                  {sale.title}
                </h2>
                <p className="text-sm text-rose-500">
                  {formatDate(sale.startsAt as Date)} -{" "}
                  {formatDate(sale.endsAt as Date)}
                </p>
              </div>
              <p className="text-sm text-rose-500">
                {sale.description ?? "Nhanh tay sở hữu những sản phẩm hot với giá ưu đãi!"}
              </p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sale.products.map((item: FlashSaleProduct) => (
                <Link
                  key={item.product._id.toString()}
                  href={`/products/${item.product.slug}`}
                  className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-neutral-100">
                    <Image
                      src={item.product.images?.[0]?.url ?? "/placeholder.png"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-neutral-800">
                      {item.product.name}
                    </p>
                    <p className="mt-2 text-lg font-bold text-rose-500">
                      {formatCurrency(item.flashPrice)}
                    </p>
                    <p className="text-xs text-neutral-400 line-through">
                      {formatCurrency(item.product.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}


