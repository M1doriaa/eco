"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import {
  HeartIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useCartStore } from "@/hooks/useCartStore";
import { useAuth } from "@/hooks/useAuth";

const mainNav = [
  { label: "Mới & Nổi bật", href: "/products?sort=newest" },
  { label: "Nam", href: "/products?category=nam" },
  { label: "Nữ", href: "/products?category=nu" },
  { label: "Trẻ em", href: "/products?category=tre-em" },
  { label: "Khuyến mãi", href: "/products?sort=best_seller" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { items } = useCartStore();
  const { user } = useAuth();
  const [keyword, setKeyword] = useState("");

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = keyword.trim();
    if (!trimmed) return;
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="flex w-full items-center justify-between bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-600 sm:px-6 lg:px-10">
        <p>Miễn phí giao hàng cho đơn hàng thành viên hangthethao.</p>
        <div className="hidden gap-4 sm:flex">
          <Link href="/pages/lien-he" className="hover:text-black">
            Liên hệ
          </Link>
          <Link href="/pages/chinh-sach-doi-tra" className="hover:text-black">
            Chính sách đổi trả
          </Link>
          <Link href="/pages/cham-soc-khach-hang" className="hover:text-black">
            Hỗ trợ
          </Link>
        </div>
      </div>
      <div className="bg-black">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="text-xl font-semibold uppercase tracking-[0.3em] text-white"
          >
            hangthethao
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-white md:flex">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition hover:text-neutral-200 ${
                  isActive(item.href) ? "text-neutral-200" : "text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/flash-sale"
              className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-black transition hover:bg-neutral-200"
            >
              Flash Sale
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <form
              onSubmit={handleSearch}
              className="hidden items-center gap-2 rounded-full bg-neutral-800 px-4 py-2 md:flex"
            >
              <MagnifyingGlassIcon className="h-4 w-4 text-neutral-400" />
              <input
                type="text"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm kiếm"
                className="w-36 bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
              />
            </form>
            <Link
              href="/wishlist"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-neutral-800"
            >
              <HeartIcon className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-neutral-800"
            >
              <ShoppingBagIcon className="h-5 w-5" />
              {items.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-semibold text-black">
                  {items.length}
                </span>
              )}
            </Link>
            <Link
              href={user ? "/account" : "/auth/login"}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-neutral-800"
            >
              <UserIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 border-t border-neutral-800 px-4 py-3 md:hidden"
        >
          <MagnifyingGlassIcon className="h-5 w-5 text-neutral-400" />
          <input
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm kiếm sản phẩm"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
          />
        </form>
      </div>
    </header>
  );
}


