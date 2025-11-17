"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/account", label: "Tổng quan" },
  { href: "/account/orders", label: "Đơn hàng" },
  { href: "/account/addresses", label: "Địa chỉ giao hàng" },
  { href: "/account/wishlist", label: "Yêu thích" },
  { href: "/account/profile", label: "Thông tin cá nhân" },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="space-y-4 rounded-2xl border border-neutral-200/70 bg-white p-5">
      <h2 className="text-lg font-semibold text-neutral-800">Tài khoản</h2>
      <nav className="space-y-2 text-sm">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`block rounded-lg px-3 py-2 font-medium transition ${
              pathname === link.href
                ? "bg-emerald-50 text-emerald-600"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-800"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}



