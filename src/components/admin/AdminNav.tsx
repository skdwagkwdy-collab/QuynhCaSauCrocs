"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Sản phẩm", icon: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", match: (p: string) => p === "/admin" || p.startsWith("/admin/san-pham") },
  { href: "/admin/danh-muc", label: "Danh mục", icon: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", match: (p: string) => p.startsWith("/admin/danh-muc") },
  { href: "/admin/tai-khoan", label: "Tài khoản", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-5 8-5s7 1 8 5", match: (p: string) => p.startsWith("/admin/tai-khoan") },
];

/** Thanh chuyển mục: nằm dưới đáy trên điện thoại (vừa tầm ngón cái), nằm trên cùng trên máy tính. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mục quản trị"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line glass pb-[env(safe-area-inset-bottom)] md:bottom-auto md:top-0 md:border-b md:border-t-0 md:pb-0"
    >
      <ul className="mx-auto flex max-w-3xl md:gap-2 md:px-4">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.href} className="flex-1 md:flex-none">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium md:flex-row md:gap-2 md:px-4 md:text-base ${active ? "text-moss" : "text-muted hover:text-ink"}`}
              >
                <svg viewBox="0 0 24 24" className="size-6 md:size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={t.icon} />
                </svg>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
