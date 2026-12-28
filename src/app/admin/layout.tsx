import type { Metadata, Viewport } from "next";

/** Khung chung của trang quản trị. Tách hẳn khỏi trang khách và không cho Google đưa vào kết quả tìm kiếm. */
export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị" },
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Quản trị" },
};

export const viewport: Viewport = { themeColor: "#f4f6f6", viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-mist pt-[env(safe-area-inset-top)]">{children}</div>;
}
