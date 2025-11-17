import Link from "next/link";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-emerald-600">
            Trang chủ
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1">
            <span>/</span>
            {item.href && index !== items.length - 1 ? (
              <Link href={item.href} className="hover:text-emerald-600">
                {item.label}
              </Link>
            ) : (
              <span className="text-neutral-700">{item.label}</span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}



