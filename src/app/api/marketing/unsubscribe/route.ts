import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { EmailSubscription } from "@/models/EmailSubscription";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email là bắt buộc" },
        { status: 400 },
      );
    }

    await connectDB();
    const subscription = await EmailSubscription.findOneAndUpdate(
      { email: email.toLowerCase() },
      { isActive: false, unsubscribedAt: new Date() },
      { new: true },
    );

    if (!subscription) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy email đăng ký" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Đã hủy đăng ký nhận tin",
    });
  } catch (error) {
    console.error("POST /api/marketing/unsubscribe error", error);
    return NextResponse.json(
      { success: false, message: "Không thể hủy đăng ký" },
      { status: 500 },
    );
  }
}



