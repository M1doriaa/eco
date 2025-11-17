import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireAuth();
    await connectDB();
    return success({
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      marketingOptIn: user.marketingOptIn,
      avatarUrl: user.avatarUrl,
    });
  } catch (error) {
    console.error("GET /api/account/profile error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể tải thông tin cá nhân", { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth();
    await connectDB();
    const { name, phone, marketingOptIn, avatarUrl } = await request.json();

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (typeof marketingOptIn === "boolean") user.marketingOptIn = marketingOptIn;
    if (avatarUrl) user.avatarUrl = avatarUrl;

    await user.save();

    return success({
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      marketingOptIn: user.marketingOptIn,
      avatarUrl: user.avatarUrl,
    });
  } catch (error) {
    console.error("PATCH /api/account/profile error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể cập nhật thông tin cá nhân", { status: 500 });
  }
}



