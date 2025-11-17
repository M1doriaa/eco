import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { formatDate } from "@/utils/format";

export default async function AdminCustomersPage() {
  await connectDB();
  const customers = await User.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-800">
          Khách hàng
        </h1>
        <p className="text-sm text-neutral-500">
          Quản lý thông tin khách hàng, trạng thái nhận bản tin và phân loại nhóm.
        </p>
      </div>
      <div className="rounded-2xl border border-neutral-200">
        <table className="w-full text-sm text-neutral-600">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 text-left">Tên khách hàng</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Ngày tham gia</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id.toString()} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-semibold text-neutral-800">
                  {customer.name}
                </td>
                <td className="px-4 py-3 text-center">{customer.email}</td>
                <td className="px-4 py-3 text-center">{customer.phone ?? "-"}</td>
                <td className="px-4 py-3 text-center">
                  <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-600">
                    {customer.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {formatDate(customer.createdAt as Date)}
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-500" colSpan={5}>
                  Chưa có khách hàng nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}



