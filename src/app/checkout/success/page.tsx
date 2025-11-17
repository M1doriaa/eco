import Link from "next/link";
import { Breadcrumb } from "@/components/common/Breadcrumb";

interface SuccessPageProps {
  searchParams: { code?: string };
}

export default function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Giỏ hàng", href: "/cart" },
          { label: "Thanh toán", href: "/checkout" },
          { label: "Hoàn tất" },
        ]}
      />
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-10 text-center">
        <h1 className="text-2xl font-semibold text-emerald-700">
          Đặt hàng thành công!
        </h1>
        <p className="mt-3 text-neutral-600">
          Cảm ơn bạn đã tin tưởng Next Commerce. Chúng tôi sẽ liên hệ để xác nhận
          đơn hàng trong thời gian sớm nhất.
        </p>
        {searchParams.code && (
          <p className="mt-2 text-sm text-neutral-500">
            Mã đơn hàng của bạn:{" "}
            <span className="font-semibold text-neutral-700">
              {searchParams.code}
            </span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/products"
            className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Tiếp tục mua sắm
          </Link>
          <Link
            href="/account/orders"
            className="rounded-full border border-emerald-500 px-6 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
          >
            Xem lịch sử đơn hàng
          </Link>
        </div>
      </div>
    </div>
  );
}



