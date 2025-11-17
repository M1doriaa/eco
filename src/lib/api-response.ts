import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

export function success<T>(data: T, init?: ResponseInit) {
  return NextResponse.json<ApiResponse<T>>(
    {
      success: true,
      data,
    },
    init,
  );
}

export function failure(
  message: string,
  options?: {
    status?: number;
    errors?: Record<string, string>;
  },
) {
  return NextResponse.json<ApiResponse<null>>(
    {
      success: false,
      message,
      errors: options?.errors,
    },
    { status: options?.status ?? 400 },
  );
}

export function getPagination(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "12", 10);

  return {
    page: Number.isNaN(page) ? 1 : page,
    pageSize: Number.isNaN(pageSize) ? 12 : Math.min(pageSize, 100),
  };
}



