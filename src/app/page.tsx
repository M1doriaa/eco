import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { FlashSale } from "@/models/FlashSale";
import { BlogPost } from "@/models/BlogPost";
import { ProductGrid } from "@/components/products/ProductGrid";
import { NewsletterSignup } from "@/components/marketing/NewsletterSignup";
import { formatCurrency, formatDate } from "@/utils/format";
import type { FlashSaleProduct, ProductSummary } from "@/types";

export const dynamic = "force-dynamic";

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

type BlogPostDoc = {
  _id: { toString(): string };
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  publishedAt?: Date;
};

type HeroBanner = {
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
};

type CategoryTile = {
  title: string;
  tagline: string;
  href: string;
  image: string;
};

type SportHighlight = {
  title: string;
  description: string;
  image: string;
  href: string;
};

type StoryHighlight = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: Date;
  coverImage?: string;
};

async function getHomeData() {
  await connectDB();
  const [featuredProductsRaw, newProductsRaw, flashSaleRaw, blogPostsRaw] =
    await Promise.all([
      Product.find({ featured: true, status: "published" })
        .sort({ updatedAt: -1 })
        .limit(6)
        .lean(),
      Product.find({ status: "published" })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      FlashSale.findOne({
        isActive: true,
        startsAt: { $lte: new Date() },
        endsAt: { $gte: new Date() },
      })
        .populate("products.product")
        .lean(),
      BlogPost.find({ isPublished: true })
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean(),
    ]);

  return {
    featuredProducts: featuredProductsRaw as unknown as ProductDoc[],
    newProducts: newProductsRaw as unknown as ProductDoc[],
    flashSale: flashSaleRaw as unknown as FlashSaleDoc | null,
    stories: blogPostsRaw as unknown as BlogPostDoc[],
  };
}

export default async function Home() {
  const { featuredProducts, newProducts, flashSale, stories } =
    await getHomeData();

  const toProductSummary = (product: ProductDoc): ProductSummary => ({
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    price: product.price,
    salePrice: product.salePrice ?? undefined,
    stock: product.stock,
    featured: product.featured,
    isFlashSale: product.isFlashSale,
    flashSaleEndsAt: product.flashSaleEndsAt
      ? product.flashSaleEndsAt.toString()
      : undefined,
    images: product.images ?? [],
    rating: product.rating ?? 0,
    ratingCount: product.ratingCount ?? 0,
  });

  const heroBanners: HeroBanner[] = [
    {
      title: "hangthethao Run Club",
      subtitle: "Bộ sưu tập mới",
      description:
        "Bứt phá mọi giới hạn với trang phục chạy bộ mới nhẹ và thoáng hơn, sẵn sàng cho từng bước chạy.",
      ctaLabel: "Khám phá",
      ctaHref: "/products?category=running",
      image:
        "https://images.unsplash.com/photo-1521410843932-04966a3c1b72?auto=format&fit=crop&w=1600&q=80",
    },
    {
      title: "Everyday Icons",
      subtitle: "Lifestyle",
      description: "Phong cách đường phố, phối cùng mọi outfit trong ngày.",
      ctaLabel: "Mua ngay",
      ctaHref: "/products?category=lifestyle",
      image:
        "https://images.unsplash.com/photo-1529331586050-8630a19e8e5f?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "Play Bold",
      subtitle: "Kids",
      description: "Trang phục năng động dành cho các vận động viên nhí.",
      ctaLabel: "Xem thêm",
      ctaHref: "/products?category=tre-em",
      image:
        "https://images.unsplash.com/photo-1517341725615-59499d4dfc5d?auto=format&fit=crop&w=900&q=80",
    },
  ];

  const categoryTiles: CategoryTile[] = [
    {
      title: "Nam",
      tagline: "Phong độ tối đa",
      href: "/products?category=nam",
      image:
        "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "Nữ",
      tagline: "Phong cách & Hiệu suất",
      href: "/products?category=nu",
      image:
        "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "Trẻ em",
      tagline: "Lớn cùng ước mơ",
      href: "/products?category=tre-em",
      image:
        "https://images.unsplash.com/photo-1516642499105-492ff3ac521f?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "Khuyến mãi",
      tagline: "Giảm giá cực sốc",
      href: "/products?sort=best_seller",
      image:
        "https://images.unsplash.com/photo-1484519332611-516457305ff6?auto=format&fit=crop&w=900&q=80",
    },
  ];

  const sportHighlights: SportHighlight[] = [
    {
      title: "Running",
      description: "Giày và trang phục tối ưu cho đường chạy dài.",
      image:
        "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
      href: "/products?category=running",
    },
    {
      title: "Basketball",
      description: "Sẵn sàng bùng nổ trên từng pha bật cao.",
      image:
        "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=900&q=80",
      href: "/products?category=bong-ro",
    },
    {
      title: "Training",
      description: "Thiết bị tập luyện chuẩn phòng gym ngay tại nhà.",
      image:
        "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80",
      href: "/products?category=training",
    },
  ];

  const productHighlights = {
    featured: featuredProducts.map(toProductSummary),
    newArrivals: newProducts.map(toProductSummary),
  };

  const flashSaleItems: FlashSaleProduct[] = flashSale
    ? flashSale.products.map((item) => ({
        product: toProductSummary(item.product),
        flashPrice: item.flashPrice,
        stock: item.stock,
      }))
    : [];

  const storiesHighlight: StoryHighlight[] = stories.map((story) => ({
    id: story._id.toString(),
    title: story.title,
    slug: story.slug,
    excerpt: story.excerpt,
    publishedAt: story.publishedAt,
    coverImage: story.coverImage,
  }));

  return (
    <div className="space-y-20">
      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <article className="group relative min-h-[420px] overflow-hidden rounded-3xl bg-neutral-900">
          <Image
            src={heroBanners[0].image}
            alt={heroBanners[0].title}
            fill
            priority
            className="object-cover opacity-80 transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/10" />
          <div className="relative flex h-full flex-col justify-end gap-4 p-10 text-white">
            <span className="text-xs font-semibold uppercase tracking-[0.4em] text-neutral-200">
              {heroBanners[0].subtitle}
            </span>
            <h1 className="text-4xl font-semibold uppercase tracking-tight">
              {heroBanners[0].title}
            </h1>
            <p className="max-w-xl text-sm text-neutral-200">
              {heroBanners[0].description}
            </p>
            <Link
              href={heroBanners[0].ctaHref}
              className="w-fit rounded-full bg-white px-6 py-2 text-xs font-semibold uppercase tracking-wide text-black transition hover:bg-neutral-200"
            >
              {heroBanners[0].ctaLabel}
            </Link>
          </div>
        </article>
        <div className="grid gap-4">
          {heroBanners.slice(1).map((banner) => (
            <Link
              key={banner.title}
              href={banner.ctaHref}
              className="group relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-3xl bg-neutral-900"
            >
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                className="object-cover opacity-80 transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-black/10 to-transparent" />
              <div className="relative flex flex-col gap-2 p-6 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-neutral-200">
                  {banner.subtitle}
                </span>
                <h2 className="text-xl font-semibold uppercase tracking-tight">
                  {banner.title}
                </h2>
                <p className="text-xs text-neutral-200">{banner.description}</p>
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {banner.ctaLabel} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold uppercase tracking-[0.3em]">
            Shop by Category
          </h2>
          <Link
            href="/products"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-600 hover:text-black"
          >
            Tất cả sản phẩm
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryTiles.map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-3xl bg-neutral-100"
            >
              <Image
                src={tile.image}
                alt={tile.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              <div className="relative flex flex-col gap-1 p-6 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-neutral-200">
                  {tile.tagline}
                </span>
                <h3 className="text-xl font-semibold uppercase tracking-tight">
                  {tile.title}
                </h3>
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-200">
                  Mua ngay →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold uppercase tracking-[0.3em]">
            New Arrivals
          </h2>
          <Link
            href="/products?sort=newest"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-600 hover:text-black"
          >
            Xem tất cả
          </Link>
        </div>
        <ProductGrid
          products={productHighlights.newArrivals}
          emptyText="Đang cập nhật hàng mới."
        />
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold uppercase tracking-[0.3em]">
            Trending Now
          </h2>
          <Link
            href="/products?sort=best_seller"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-600 hover:text-black"
          >
            Xem thêm
          </Link>
        </div>
        <ProductGrid
          products={productHighlights.featured}
          emptyText="Đang cập nhật xu hướng nổi bật."
        />
      </section>

      {flashSale && flashSaleItems.length > 0 ? (
        <section className="space-y-6 rounded-3xl bg-neutral-900 px-6 py-10 text-white">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-neutral-300">
                Flash Sale Spotlight
              </p>
              <h2 className="text-3xl font-semibold uppercase tracking-tight">
                {flashSale.title}
              </h2>
              <p className="text-sm text-neutral-300">
                Kết thúc lúc {formatDate(flashSale.endsAt)}
              </p>
            </div>
            <Link
              href="/flash-sale"
              className="w-fit rounded-full bg-white px-6 py-2 text-xs font-semibold uppercase tracking-wide text-black transition hover:bg-neutral-200"
            >
              Xem chi tiết
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {flashSaleItems.map((item) => (
              <Link
                key={item.product._id}
                href={`/products/${item.product.slug}`}
                className="group relative flex gap-4 overflow-hidden rounded-3xl bg-neutral-800 p-4"
              >
                <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-2xl bg-neutral-700">
                  <Image
                    src={
                      item.product.images?.[0]?.url ??
                      "https://images.unsplash.com/photo-1521579971123-1192931a1452?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={item.product.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-col justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] uppercase tracking-wide text-neutral-300">
                      Tiết kiệm tới {formatCurrency(item.product.price - item.flashPrice)}
                    </p>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-lg font-semibold text-white">
                      {formatCurrency(item.flashPrice)}
                    </span>
                    <span className="text-xs text-neutral-400 line-through">
                      {formatCurrency(item.product.price)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-neutral-900 px-10 py-12 text-white md:flex-row">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-neutral-300">
              hangthethao Membership
            </p>
            <h2 className="text-3xl font-semibold uppercase tracking-tight">
              Ưu đãi dành riêng cho thành viên
            </h2>
            <p className="text-sm text-neutral-300">
              Nhận ưu đãi sớm, quà tặng sinh nhật và quyền truy cập các bộ sưu tập giới hạn.
            </p>
          </div>
          <Link
            href="/auth/register"
            className="rounded-full bg-white px-6 py-2 text-xs font-semibold uppercase tracking-wide text-black transition hover:bg-neutral-200"
          >
            Tham gia ngay
          </Link>
        </section>
      )}

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold uppercase tracking-[0.3em]">
            Shop by Sport
          </h2>
          <Link
            href="/products"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-600 hover:text-black"
          >
            Xem thêm môn thể thao
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {sportHighlights.map((sport) => (
            <Link
              key={sport.title}
              href={sport.href}
              className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl"
            >
              <Image
                src={sport.image}
                alt={sport.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative flex flex-col gap-2 p-6 text-white">
                <h3 className="text-xl font-semibold uppercase tracking-tight">
                  {sport.title}
                </h3>
                <p className="text-xs text-neutral-200">{sport.description}</p>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-200">
                  Khám phá →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {storiesHighlight.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold uppercase tracking-[0.3em]">
              Stories from hangthethao
            </h2>
            <Link
              href="/blog"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-600 hover:text-black"
            >
              Đọc thêm
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {storiesHighlight.map((story) => (
              <Link
                key={story.id}
                href={`/blog/${story.slug}`}
                className="group overflow-hidden rounded-3xl border border-neutral-200"
              >
                <div className="relative h-48 w-full overflow-hidden bg-neutral-100">
                  <Image
                    src={
                      story.coverImage ??
                      "https://images.unsplash.com/photo-1517832207067-4db24a2ae47c?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={story.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-3 p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-neutral-500">
                    {story.publishedAt ? formatDate(story.publishedAt) : "Blog"}
                  </p>
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {story.title}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    {story.excerpt ?? "Khám phá thêm cảm hứng luyện tập và phong cách từ hangthethao."}
                  </p>
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Đọc ngay →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-3xl bg-neutral-100 p-10">
        <div className="grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-neutral-500">
              Member Exclusive
            </p>
            <h2 className="text-3xl font-semibold uppercase tracking-tight text-neutral-900">
              Ưu đãi đặc quyền dành cho bạn
            </h2>
            <p className="text-sm text-neutral-600">
              Nhận thông báo sớm về sản phẩm giới hạn, sự kiện chạy bộ và các chương trình ưu đãi chỉ dành cho thành viên hangthethao.
            </p>
          </div>
          <NewsletterSignup />
        </div>
      </section>
    </div>
  );
}

