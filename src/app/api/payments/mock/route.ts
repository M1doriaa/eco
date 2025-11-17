import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { paymentMethod, amount } = await request.json();
    if (!paymentMethod || !amount) {
      return NextResponse.json(
        { success: false, message: "Thiếu thông tin thanh toán" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Tạo giao dịch giả lập thành công",
      data: {
        paymentMethod,
        amount,
        status: "pending",
        redirectUrl: `/checkout/confirm?method=${paymentMethod}`,
      },
    });
  } catch (error) {
    console.error("POST /api/payments/mock error", error);
    return NextResponse.json(
      { success: false, message: "Không thể tạo giao dịch" },
      { status: 500 },
    );
  }
}



