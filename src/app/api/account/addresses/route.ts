import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { addressSchema } from "@/lib/validators";
import { success, failure } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await requireAuth();
    await connectDB();
    return success(user.addresses);
  } catch (error) {
    console.error("GET /api/account/addresses error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể tải địa chỉ", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    await connectDB();
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);

    if (!parsed.success) {
      return failure("Dữ liệu địa chỉ không hợp lệ", { status: 400 });
    }

    if (parsed.data.isDefault) {
      user.addresses = user.addresses.map((addr) => ({
        ...addr,
        isDefault: false,
      }));
    }

    user.addresses.push({
      ...parsed.data,
      isDefault: parsed.data.isDefault ?? user.addresses.length === 0,
    });

    await user.save();
    return success(user.addresses);
  } catch (error) {
    console.error("POST /api/account/addresses error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể thêm địa chỉ", { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireAuth();
    await connectDB();
    const body = await request.json();
    const index = body.index;
    const parsed = addressSchema.safeParse(body.address);

    if (typeof index !== "number" || !parsed.success) {
      return failure("Dữ liệu địa chỉ không hợp lệ", { status: 400 });
    }

    if (!user.addresses[index]) {
      return failure("Không tìm thấy địa chỉ", { status: 404 });
    }

    if (parsed.data.isDefault) {
      user.addresses = user.addresses.map((addr, idx) => ({
        ...addr,
        isDefault: idx === index,
      }));
    }

    user.addresses[index] = {
      ...parsed.data,
      isDefault:
        parsed.data.isDefault ??
        user.addresses[index].isDefault ??
        index === 0,
    };

    await user.save();
    return success(user.addresses);
  } catch (error) {
    console.error("PUT /api/account/addresses error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể cập nhật địa chỉ", { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireAuth();
    await connectDB();
    const { index } = await request.json();

    if (typeof index !== "number" || !user.addresses[index]) {
      return failure("Không tìm thấy địa chỉ", { status: 400 });
    }

    user.addresses.splice(index, 1);
    if (!user.addresses.some((addr) => addr.isDefault) && user.addresses[0]) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return success(user.addresses);
  } catch (error) {
    console.error("DELETE /api/account/addresses error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Vui lòng đăng nhập", { status: 401 });
    }
    return failure("Không thể xóa địa chỉ", { status: 500 });
  }
}



