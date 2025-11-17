import { apiFetch } from "@/services/api-client";

export async function listCoupons(page = 1, pageSize = 20) {
  return apiFetch(`/api/coupons?page=${page}&pageSize=${pageSize}`);
}

export async function createCoupon(data: Record<string, unknown>) {
  return apiFetch("/api/coupons", {
    method: "POST",
    body: JSON.stringify(data),
  });
}



