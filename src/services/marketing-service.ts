import { apiFetch } from "@/services/api-client";

export async function subscribeNewsletter(email: string, name?: string) {
  return apiFetch("/api/marketing/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, name }),
  });
}



