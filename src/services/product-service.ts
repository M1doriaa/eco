import type { ProductListQuery } from "@/types";
import { apiFetch } from "@/services/api-client";

export async function fetchProducts(query: ProductListQuery = {}) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("pageSize", String(query.limit));
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.brand) params.set("brand", query.brand);
  if (query.minPrice) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice));
  if (query.sort) params.set("sort", query.sort);
  if (query.tags?.length) params.set("tags", query.tags.join(","));
  if (query.inStockOnly) params.set("inStock", "true");
  if (query.flashSaleOnly) params.set("flashSale", "true");

  return apiFetch(`/api/products?${params.toString()}`);
}

export async function fetchProductDetail(slug: string) {
  return apiFetch(`/api/products/${slug}`);
}



