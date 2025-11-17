import { NextResponse } from "next/server";

const BASE_RATE = 25000;
const DISTANT_PROVINCES = new Set([
  "Hà Giang",
  "Cà Mau",
  "Điện Biên",
  "Lai Châu",
  "Lạng Sơn",
]);

export async function POST(request: Request) {
  try {
    const { province, district, weight = 1 } = await request.json();
    if (!province || !district) {
      return NextResponse.json(
        { success: false, message: "Thiếu thông tin địa chỉ" },
        { status: 400 },
      );
    }

    let fee = BASE_RATE;
    if (DISTANT_PROVINCES.has(province)) {
      fee += 15000;
    }

    const weightSurcharge = Math.max(0, weight - 1) * 5000;
    fee += weightSurcharge;

    return NextResponse.json({
      success: true,
      data: {
        province,
        district,
        fee,
        estimatedDays: DISTANT_PROVINCES.has(province) ? 5 : 3,
      },
    });
  } catch (error) {
    console.error("POST /api/shipping/rates error", error);
    return NextResponse.json(
      { success: false, message: "Không thể tính phí vận chuyển" },
      { status: 500 },
    );
  }
}



