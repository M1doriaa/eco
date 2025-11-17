export async function apiFetch<T>(
  input: RequestInfo,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include",
  });

  const json = await response.json();
  if (!response.ok) {
    const error = new Error(json?.message ?? "Có lỗi xảy ra");
    (error as { status?: number }).status = response.status;
    throw error;
  }

  return json;
}



