import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { checkoutSchema } from "@/lib/validators";
import { generateOrderCode } from "@/utils/order";
import { success, failure, getPagination } from "@/lib/api-response";
import { requireRole, getCurrentUser } from "@/lib/auth-helpers";

function calculateShippingFee(province: string) {
  const normalized = province?.toLowerCase() ?? "";
  if (normalized.includes("hồ chí minh") || normalized.includes("hanoi")) {
    return 25000;
  }
  return 30000;
}

async function applyCoupon(
  couponCode: string,
  orderSubtotal: number,
  userId?: string,
) {
  const coupon = await Coupon.findOne({
    code: couponCode.toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    throw new Error("Mã giảm giá không tồn tại");
  }

  const now = new Date();
  if (coupon.startAt && coupon.startAt > now) {
    throw new Error("Mã giảm giá chưa được kích hoạt");
  }

  if (coupon.endAt && coupon.endAt < now) {
    throw new Error("Mã giảm giá đã hết hạn");
  }

  if (coupon.minimumOrderValue && orderSubtotal < coupon.minimumOrderValue) {
    throw new Error("Đơn hàng chưa đạt giá trị tối thiểu để áp dụng mã");
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new Error("Mã giảm giá đã hết lượt sử dụng");
  }

  if (
    coupon.applicableUserIds.length > 0 &&
    (!userId ||
      !coupon.applicableUserIds.some(
        (eligibleUser) => eligibleUser.toString() === userId,
      ))
  ) {
    throw new Error("Bạn không nằm trong danh sách sử dụng mã này");
  }

  let discount = 0;
  switch (coupon.discountType) {
    case "percentage":
      discount = (orderSubtotal * coupon.discountValue) / 100;
      break;
    case "fixed_amount":
      discount = coupon.discountValue;
      break;
    case "free_shipping":
      discount = 0;
      break;
    default:
      discount = 0;
  }

  if (coupon.maximumDiscountValue) {
    discount = Math.min(discount, coupon.maximumDiscountValue);
  }

  return { coupon, discount };
}

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin", "manager", "staff"]);
    await connectDB();

    const { page, pageSize } = getPagination(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const query: Record<string, unknown> = {};

    if (status) {
      query.status = status;
    }

    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate("user")
      .populate("items.product");

    return success({
      items: orders,
      pagination: { total, page, pageSize },
    });
  } catch (error) {
    console.error("GET /api/orders error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 403
    ) {
      return failure((error as Error).message, { status: 403 });
    }
    return failure("Không thể tải danh sách đơn hàng", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const sessionUser = await getCurrentUser();

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return failure("Dữ liệu không hợp lệ", { status: 400 });
    }

    const { customer, shipping, items, couponCode, paymentMethod, note } =
      parsed.data;

    const orderItems = [];
    let subTotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return failure(`Sản phẩm ${item.name} không tồn tại`, {
          status: 400,
        });
      }

      let price = product.salePrice ?? product.price;
      let variantOptions: Record<string, string> | undefined;

      if (item.variantId) {
        const variant = product.variants.find(
          (variantItem) => variantItem.sku === item.variantId,
        );
        if (!variant) {
          return failure(`Biến thể của ${item.name} không tồn tại`, {
            status: 400,
          });
        }

        if (variant.stock < item.quantity) {
          return failure(`Sản phẩm ${item.name} không đủ số lượng`, {
            status: 400,
          });
        }
        price = variant.salePrice ?? variant.price;
        variantOptions = Object.fromEntries(
          variant.options.map((option) => [option.name, option.value]),
        );
        variant.stock -= item.quantity;
        product.markModified("variants");
      } else {
        if (product.stock < item.quantity) {
          return failure(`Sản phẩm ${item.name} không đủ số lượng`, {
            status: 400,
          });
        }
        product.stock -= item.quantity;
      }

      subTotal += price * item.quantity;
      orderItems.push({
        product: product._id,
        variantId: item.variantId,
        name: product.name,
        sku: product.sku,
        price,
        salePrice: product.salePrice,
        quantity: item.quantity,
        image: product.images?.[0]?.url,
        options: variantOptions,
      });

      await product.save();
    }

    let discount = 0;
    let couponDoc;
    if (couponCode) {
      try {
        const result = await applyCoupon(
          couponCode,
          subTotal,
          sessionUser?._id.toString(),
        );
        couponDoc = result.coupon;
        discount = result.discount;
        if (couponDoc.discountType === "free_shipping") {
          discount = 0;
        }
      } catch (error) {
        return failure(error instanceof Error ? error.message : "Mã giảm giá không hợp lệ", {
          status: 400,
        });
      }
    }

    const shippingFee = couponDoc?.discountType === "free_shipping"
      ? 0
      : calculateShippingFee(shipping.province);
    const total = Math.max(subTotal - discount + shippingFee, 0);

    const order = await Order.create({
      code: generateOrderCode(),
      user: sessionUser?._id,
      guestEmail: sessionUser ? undefined : customer.email,
      items: orderItems,
      coupon: couponDoc?._id,
      shippingAddress: shipping,
      paymentMethod,
      paymentStatus:
        paymentMethod === "cod" || paymentMethod === "bank_transfer"
          ? "unpaid"
          : "unpaid",
      shippingFee,
      subTotal,
      discount,
      total,
      status: "pending",
      timeline: [
        {
          status: "pending",
          timestamp: new Date(),
          note: "Đơn hàng vừa được tạo",
        },
      ],
      notes: note,
    });

    if (couponDoc) {
      couponDoc.usedCount += 1;
      await couponDoc.save();
    }

    return success(order, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error", error);
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 401
    ) {
      return failure("Yêu cầu đăng nhập", { status: 401 });
    }
    return failure("Không thể tạo đơn hàng", { status: 500 });
  }
}


