import { ProductTable } from "@/components/admin/ProductTable";
import { ProductCreateForm } from "@/components/admin/ProductCreateForm";

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-800">
            Quản lý sản phẩm
          </h1>
          <p className="text-sm text-neutral-500">
            Thêm mới, chỉnh sửa và theo dõi tồn kho sản phẩm.
          </p>
        </div>
      </div>
      <ProductCreateForm />
      <ProductTable />
    </div>
  );
}


