import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { requireRole, requireAuth } from "@/lib/auth-helpers";
import { success, failure } from "@/lib/api-response";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await connectDB();
    const user = await requireAuth();
    const order = await Order.findById(id)
      .populate("items.product")
      .populate("user");

    if (!order) {
      return failure("Không tìm thấy đơn hàng", { status: 404 });
    }

    if (
      order.user &&
      order.user._id.toString() !== user._id.toString() &&
      user.role === "customer"
    ) {
      return failure("Bạn không có quyền truy cập đơn hàng này", {
        status: 403,
      });
    }

    return success(order);
  } catch (error: unknown) {
    console.error("GET /api/orders/[id] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return failure((error as Error).message, {
        status: (error as { status: number }).status,
      });
    }
    return failure("Không thể tải đơn hàng", { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const admin = await requireRole(["admin", "manager", "staff"]);
    await connectDB();
    const { status, paymentStatus, note, trackingNumber, shippingProvider } =
      await request.json();

    const order = await Order.findById(id);
    if (!order) {
      return failure("Không tìm thấy đơn hàng", { status: 404 });
    }

    if (status) {
      order.status = status;
      order.timeline.push({
        status,
        timestamp: new Date(),
        note: note ?? `Cập nhật trạng thái: ${status}`,
        actor: admin._id,
      });
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }

    if (shippingProvider) {
      order.shippingProvider = shippingProvider;
    }

    await order.save();

    return success(order);
  } catch (error: unknown) {
    console.error("PATCH /api/orders/[id] error", error);
    if (error && typeof error === "object" && "status" in error) {
      return failure((error as Error).message, {
        status: (error as { status: number }).status,
      });
    }
    return failure("Không thể cập nhật đơn hàng", { status: 500 });
  }
}


