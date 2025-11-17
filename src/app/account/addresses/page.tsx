import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { AddressManager } from "@/components/account/AddressManager";

export default async function AccountAddressesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <AccountSidebar />
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Tài khoản", href: "/account" },
            { label: "Địa chỉ giao hàng" },
          ]}
        />
        <h1 className="text-2xl font-semibold text-neutral-800">
          Địa chỉ giao hàng
        </h1>
        <AddressManager />
      </div>
    </div>
  );
}



