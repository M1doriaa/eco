import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { ProductDetailClient, type ProductDetailData } from "@/components/products/ProductDetailClient";
import { ProductGrid } from "@/components/products/ProductGrid";
import type { ProductSummary } from "@/types";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const product = await Product.findOne({ slug });
  if (!product) {
    return {
      title: "Sản phẩm không tồn tại",
    };
  }
  return {
    title: `${product.name} | hangthethao`,
    description: product.shortDescription ?? product.description ?? product.name,
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  await connectDB();
  
  // Ensure Category model is registered before populate
  void Category;
  
  const product = await Product.findOne({ slug })
    .populate("categories")
    .lean();

  if (!product) {
    notFound();
  }

  const relatedProductsRaw = await Product.find({
    categories: { $in: product.categories },
    _id: { $ne: product._id },
    status: "published",
  })
    .limit(4)
    .lean();

  const mapVariant = (variant: {
    sku: string;
    name: string;
    price: number;
    salePrice?: number;
    stock: number;
    options?: Array<{ name: string; value: string }>;
  }) => ({
    sku: variant.sku,
    name: variant.name,
    price: variant.price,
    salePrice: variant.salePrice,
    stock: variant.stock,
    options: variant.options ?? [],
  });

  const productData: ProductDetailData = {
    _id: product._id.toString(),
    name: product.name,
    sku: product.sku,
    description: product.description,
    price: product.price,
    salePrice: product.salePrice,
    stock: product.stock,
    variants: product.variants?.map(mapVariant) ?? [],
    images: product.images ?? [],
    rating: product.rating ?? 0,
    ratingCount: product.ratingCount ?? 0,
  };

  const relatedProducts: ProductSummary[] = relatedProductsRaw.map(
    (related) => ({
      _id: related._id.toString(),
      name: related.name,
      slug: related.slug,
      sku: related.sku,
      price: related.price,
      salePrice: related.salePrice ?? undefined,
      stock: related.stock,
      images: related.images ?? [],
      featured: related.featured,
      isFlashSale: related.isFlashSale,
      flashSaleEndsAt: related.flashSaleEndsAt
        ? related.flashSaleEndsAt.toString()
        : undefined,
      rating: related.rating ?? 0,
      ratingCount: related.ratingCount ?? 0,
    }),
  );

  return (
    <div className="space-y-12">
      <Breadcrumb
        items={[
          { label: "Sản phẩm", href: "/products" },
          { label: product.name },
        ]}
      />
      <ProductDetailClient product={productData} />
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-lg font-semibold text-neutral-800">
            Sản phẩm liên quan
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}


