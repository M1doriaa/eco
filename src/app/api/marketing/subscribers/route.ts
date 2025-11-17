import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { EmailSubscription } from "@/models/EmailSubscription";
import { requireRole } from "@/lib/auth-helpers";
import { success, failure, getPagination } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();

    const { page, pageSize } = getPagination(request);
    const includeInactive =
      new URL(request.url).searchParams.get("includeInactive") === "true";

    const filter = includeInactive ? {} : { isActive: true };
    const total = await EmailSubscription.countDocuments(filter);
    const subscribers = await EmailSubscription.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    return success({
      items: subscribers,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/marketing/subscribers error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure("Không có quyền truy cập", { status: 403 });
    }
    return failure("Không thể tải danh sách subscribers", { status: 500 });
  }
}



