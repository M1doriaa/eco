import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validators";
import { sendMail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu không hợp lệ",
          errors,
        },
        { status: 400 },
      );
    }

    const { name, email, password, confirmPassword, marketingOptIn } =
      parsed.data;

    if (password !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Mật khẩu xác nhận không khớp",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Email đã được đăng ký",
        },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      name,
      email,
      passwordHash,
      marketingOptIn: marketingOptIn ?? false,
    });

    if (marketingOptIn) {
      await sendMail({
        to: email,
        subject: "Chào mừng đến với Next Commerce",
        html: `<p>Xin chào ${name},</p><p>Cảm ơn bạn đã đăng ký nhận tin tại cửa hàng của chúng tôi!</p>`,
      }).catch((error) => {
        console.warn("Không thể gửi email chào mừng:", error);
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký thành công",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Register error", error);
    return NextResponse.json(
      {
        success: false,
        message: "Đã có lỗi xảy ra, vui lòng thử lại sau",
      },
      { status: 500 },
    );
  }
}



