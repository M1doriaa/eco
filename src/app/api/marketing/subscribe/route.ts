import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { EmailSubscription } from "@/models/EmailSubscription";

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email là bắt buộc" },
        { status: 400 },
      );
    }

    await connectDB();
    const normalizedEmail = String(email).toLowerCase();
    const subscription = await EmailSubscription.findOneAndUpdate(
      { email: normalizedEmail },
      {
        email: normalizedEmail,
        name,
        isActive: true,
        $setOnInsert: { tags: ["newsletter"] },
      },
      { new: true, upsert: true },
    );

    return NextResponse.json({
      success: true,
      message: "Đăng ký nhận tin thành công",
      data: subscription,
    });
  } catch (error) {
    console.error("POST /api/marketing/subscribe error", error);
    return NextResponse.json(
      { success: false, message: "Không thể đăng ký nhận tin" },
      { status: 500 },
    );
  }
}



