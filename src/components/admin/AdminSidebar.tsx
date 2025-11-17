"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/products", label: "Quản lý sản phẩm" },
  { href: "/admin/orders", label: "Quản lý đơn hàng" },
  { href: "/admin/customers", label: "Khách hàng" },
  { href: "/admin/marketing", label: "Marketing & Khuyến mãi" },
  { href: "/admin/content", label: "Nội dung" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col gap-2 border-r border-neutral-200 bg-white p-4 lg:flex">
      <p className="px-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Bảng điều khiển
      </p>
      <nav className="space-y-1">
        {adminLinks.map((link) => {
          const isActive =
            pathname === link.href ||
            (link.href !== "/admin" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-50 text-emerald-600"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}



