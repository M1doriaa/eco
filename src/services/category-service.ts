import { apiFetch } from "@/services/api-client";

export async function fetchCategories(includeInactive = false) {
  const params = new URLSearchParams();
  if (includeInactive) params.set("includeInactive", "true");
  return apiFetch(`/api/categories?${params.toString()}`);
}



