import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user || !["admin", "manager"].includes(user.role)) {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-[calc(100vh-120px)] rounded-3xl border border-neutral-200 bg-white">
      <AdminSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}



