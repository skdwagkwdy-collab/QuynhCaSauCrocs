import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { DemoNotice } from "@/components/DemoNotice";
import { LiveUpdate } from "@/components/LiveUpdate";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TabBar } from "@/components/TabBar";
import { site } from "@/config/site";
import { getCatalogVersion } from "@/lib/catalog";

/** Khung của trang khách: đầu trang, chân trang, thông tin SEO. */
export const metadata: Metadata = {
  title: { default: `${site.name} | Giày, dép và phụ kiện`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: "vi_VN", type: "website" },
  // Lưu ra màn hình chính: mở toàn màn hình như ứng dụng, không có thanh địa chỉ.
  // Chỉ khai báo ở trang khách, nên trang khác không dính biểu tượng và tên này.
  manifest: "/cua-hang.webmanifest",
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "default" },
  other: { "apple-mobile-web-app-capable": "yes" }, // cho iPhone đời iOS cũ
  icons: { icon: "/icon.svg", apple: "/bieu-tuong/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Trang phủ hết màn hình, kể cả vùng tai thỏ và vạch Home; CSS chừa chỗ bằng env(safe-area-inset-*)
  viewportFit: "cover",
  themeColor: "#eef0f0",
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-shop className="flex min-h-dvh flex-col">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Đến nội dung chính
      </a>
      <DemoNotice />
      <SiteHeader />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      {/* TabBar đọc địa chỉ trang nên cần Suspense */}
      <Suspense>
        <TabBar />
      </Suspense>
      <AppShell />
      <Suspense>
        <CatalogUpdates />
      </Suspense>
    </div>
  );
}

/** Gắn mã phiên bản dữ liệu của trang này để LiveUpdate so với bản mới nhất trên máy chủ. */
async function CatalogUpdates() {
  return <LiveUpdate version={await getCatalogVersion()} />;
}
