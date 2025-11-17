import Link from "next/link";

const exploreLinks = [
  { label: "New & Featured", href: "/products?sort=newest" },
  { label: "Men", href: "/products?category=nam" },
  { label: "Women", href: "/products?category=nu" },
  { label: "Kids", href: "/products?category=tre-em" },
  { label: "Sale", href: "/products?sort=best_seller" },
];

const helpLinks = [
  { label: "Trợ giúp", href: "/pages/cham-soc-khach-hang" },
  { label: "Theo dõi đơn hàng", href: "/account/orders" },
  { label: "Chính sách đổi trả", href: "/pages/chinh-sach-doi-tra" },
  { label: "Chính sách bảo mật", href: "/pages/chinh-sach-bao-mat" },
];

const aboutLinks = [
  { label: "Giới thiệu hangthethao", href: "/pages/gioi-thieu" },
  { label: "Tin tức", href: "/blog" },
  { label: "Tuyển dụng", href: "/pages/tuyen-dung" },
  { label: "Liên hệ", href: "/pages/lien-he" },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-black text-neutral-200">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="text-lg font-semibold uppercase tracking-[0.3em]"
            >
              hangthethao
            </Link>
            <p className="text-sm text-neutral-400">
              Tôn vinh tinh thần thể thao với những bộ sưu tập hiện đại và
              hiệu suất cao dành cho mọi vận động viên.
            </p>
            <div className="space-y-1 text-sm text-neutral-400">
              <p>Hotline: 1900 636 456</p>
              <p>Email: support@hangthethao.vn</p>
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Khám phá
            </h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  <Link className="hover:text-white" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Hỗ trợ
            </h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              {helpLinks.map((item) => (
                <li key={item.label}>
                  <Link className="hover:text-white" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Về hangthethao
            </h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              {aboutLinks.map((item) => (
                <li key={item.label}>
                  <Link className="hover:text-white" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-xs text-neutral-500">
              Theo dõi chúng tôi trên mạng xã hội để cập nhật xu hướng mới nhất.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-neutral-800">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-neutral-500 sm:flex-row sm:px-6 lg:px-10">
          <p>© {new Date().getFullYear()} hangthethao. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/pages/dieu-khoan-su-dung" className="hover:text-white">
              Điều khoản sử dụng
            </Link>
            <Link href="/pages/chinh-sach-bao-mat" className="hover:text-white">
              Chính sách bảo mật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}


