import { OrderTable } from "@/components/admin/OrderTable";

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-800">
          Quản lý đơn hàng
        </h1>
        <p className="text-sm text-neutral-500">
          Theo dõi trạng thái và cập nhật thông tin vận chuyển của các đơn hàng.
        </p>
      </div>
      <OrderTable />
    </div>
  );
}



