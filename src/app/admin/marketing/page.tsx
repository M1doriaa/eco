import { CouponManager } from "@/components/admin/CouponManager";

export default function AdminMarketingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-800">
          Marketing & Khuyến mãi
        </h1>
        <p className="text-sm text-neutral-500">
          Tạo và quản lý mã giảm giá, chương trình ưu đãi hỗ trợ bán hàng.
        </p>
      </div>
      <CouponManager />
    </div>
  );
}



