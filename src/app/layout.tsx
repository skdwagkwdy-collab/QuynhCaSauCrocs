import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

/**
 * Khung ngoài cùng, dùng chung cho mọi trang: chỉ có font và màu.
 * Đầu trang, chân trang của khách nằm ở (khach)/layout.tsx. Trang quản trị có khung riêng.
 */

// Font được tải về lúc build và phát từ chính website, có đủ dấu tiếng Việt.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} antialiased`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
