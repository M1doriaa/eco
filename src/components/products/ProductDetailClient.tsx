"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { RatingStars } from "@/components/common/RatingStars";
import { formatCurrency } from "@/utils/format";
import { useCartStore } from "@/hooks/useCartStore";

interface VariantOption {
  name: string;
  value: string;
}

interface ProductVariant {
  sku: string;
  name: string;
  price: number;
  salePrice?: number;
  stock: number;
  options: VariantOption[];
}

interface ProductImage {
  url: string;
  alt?: string;
}

export interface ProductDetailData {
  _id: string;
  name: string;
  sku: string;
  description?: string;
  price: number;
  salePrice?: number;
  stock: number;
  variants: ProductVariant[];
  images: ProductImage[];
  rating: number;
  ratingCount: number;
}

interface ProductDetailClientProps {
  product: ProductDetailData;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantSku, setSelectedVariantSku] = useState<string | undefined>(
    product.variants?.[0]?.sku,
  );
  const [selectedImage, setSelectedImage] = useState(
    product.images?.[0]?.url ??
      "https://images.unsplash.com/photo-1521579971123-1192931a1452?auto=format&fit=crop&w=800&q=80",
  );

  const selectedVariant = useMemo(
    () => product.variants?.find((variant) => variant.sku === selectedVariantSku),
    [product.variants, selectedVariantSku],
  );

  const price = selectedVariant
    ? selectedVariant.salePrice ?? selectedVariant.price
    : product.salePrice ?? product.price;

  const stock = selectedVariant ? selectedVariant.stock : product.stock;

  const handleAddToCart = () => {
    if (stock <= 0) return;
    addItem({
      productId: product._id,
      variantId: selectedVariant?.sku,
      name: product.name,
      sku: selectedVariant?.sku ?? product.sku,
      price: product.price,
      salePrice: selectedVariant?.salePrice ?? product.salePrice,
      quantity,
      image: selectedImage,
      options: selectedVariant
        ? Object.fromEntries(
            selectedVariant.options.map((option) => [option.name, option.value]),
          )
        : undefined,
      stock,
    });
  };

  return (
    <div className="grid gap-12 md:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4">
        <div className="relative h-96 w-full overflow-hidden rounded-3xl bg-neutral-100">
          <Image
            src={selectedImage}
            alt={product.name}
            fill
            className="object-cover"
          />
        </div>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {product.images?.map((image) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setSelectedImage(image.url)}
              className={`relative aspect-square overflow-hidden rounded-xl border ${
                selectedImage === image.url
                  ? "border-emerald-500"
                  : "border-neutral-200"
              } bg-neutral-100`}
            >
              <Image
                src={image.url}
                alt={product.name}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold text-neutral-800">
            {product.name}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">SKU: {product.sku}</p>
          <div className="mt-4 flex items-center gap-3">
            <RatingStars rating={product.rating} count={product.ratingCount} />
            <span className="text-sm text-neutral-500">
              {product.ratingCount} lượt đánh giá
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-100 p-5">
          <p className="text-sm text-neutral-500">Giá bán</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-3xl font-bold text-emerald-600">
              {formatCurrency(price)}
            </span>
            {product.salePrice && (
              <span className="text-lg text-neutral-400 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-neutral-600">
            Tình trạng:{" "}
            <span className="font-semibold text-emerald-600">
              {stock > 0 ? "Còn hàng" : "Hết hàng"}
            </span>
          </p>
        </div>

        {product.variants?.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-neutral-700">Lựa chọn</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant.sku}
                  type="button"
                  onClick={() => setSelectedVariantSku(variant.sku)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    selectedVariantSku === variant.sku
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-neutral-200 text-neutral-600 hover:border-emerald-400 hover:text-emerald-600"
                  }`}
                >
                  {variant.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <QuantitySelector
            value={quantity}
            onChange={setQuantity}
            max={stock}
          />
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className="flex-1 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:bg-neutral-300"
          >
            Thêm vào giỏ hàng
          </button>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-800">
            Mô tả sản phẩm
          </h2>
          <p className="text-sm leading-relaxed text-neutral-600">
            {product.description ?? "Đang cập nhật thông tin chi tiết..."}
          </p>
        </div>
      </div>
    </div>
  );
}


