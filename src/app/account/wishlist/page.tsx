import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { ProductGrid } from "@/components/products/ProductGrid";
import type { ProductSummary } from "@/types";

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  await connectDB();
  await user.populate("wishlist");

  type WishlistItem = {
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

  const wishlistProducts: ProductSummary[] = (
    (user.wishlist as unknown as WishlistItem[]) ?? []
  ).map((product) => ({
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
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <AccountSidebar />
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Tài khoản", href: "/account" },
            { label: "Yêu thích" },
          ]}
        />
        <h1 className="text-2xl font-semibold text-neutral-800">Sản phẩm yêu thích</h1>
        <ProductGrid
          products={wishlistProducts}
          emptyText="Bạn chưa thêm sản phẩm nào vào danh sách yêu thích."
        />
      </div>
    </div>
  );
}


