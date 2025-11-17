import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { SignOutButton } from "@/components/account/SignOutButton";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatDate } from "@/utils/format";
import type { Address } from "@/models/User";

export default async function AccountOverviewPage() {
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
            { label: "Tài khoản" },
          ]}
        />
        <div className="rounded-2xl border border-neutral-200/70 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-neutral-800">
                Xin chào, {user.name}
              </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Email: {user.email}
          </p>
            </div>
            <SignOutButton />
          </div>
          <div className="mt-6 grid gap-4 text-sm text-neutral-600 sm:grid-cols-2">
            <div className="rounded-xl border border-neutral-200/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                Ngày tham gia
              </p>
              <p className="mt-2 text-base font-semibold text-neutral-800">
                {formatDate(user.createdAt)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                Địa chỉ mặc định
              </p>
              <p className="mt-2 text-base text-neutral-700">
                {(user.addresses as Address[] | undefined)
                  ?.find((addr) => addr.isDefault)?.street ??
                  "Bạn chưa thêm địa chỉ giao hàng"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


