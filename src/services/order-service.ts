import { apiFetch } from "@/services/api-client";
import type { CheckoutPayload } from "@/types";

export async function createOrder(payload: CheckoutPayload & { note?: string }) {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchOrder(id: string) {
  return apiFetch(`/api/orders/${id}`);
}

export async function fetchMyOrders(page = 1, pageSize = 10) {
  return apiFetch(`/api/account/orders?page=${page}&pageSize=${pageSize}`);
}



