import type { NextConfig } from "next";

// Cho phép next/image hiển thị ảnh lưu trong Supabase Storage của dự án.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Địa chỉ website (dùng trong link gửi khách). Trên Vercel tự lấy tên miền chính nếu chưa điền.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain && `https://${vercelDomain}`);

const nextConfig: NextConfig = {
  env: siteUrl ? { NEXT_PUBLIC_SITE_URL: siteUrl } : {},
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/**", supabaseUrl)]
      : [],
  },
  // Lớp bảo vệ trong trình duyệt
  async headers() {
    // Mọi trang: chỉ chạy mã và tải ảnh từ chính website (và kho ảnh Supabase), không cho nhúng vào web khác.
    // Next.js cần script và style viết thẳng trong trang tĩnh, nên phải giữ 'unsafe-inline'.
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob:${supabaseUrl ? ` ${new URL(supabaseUrl).origin}` : ""}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; ");
    const common = [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    // Trang quản trị: thêm việc không cho máy tìm kiếm lưu
    const headers = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Referrer-Policy", value: "same-origin" },
    ];
    return [{ source: "/:path*", headers: common }, ...["/admin/:path*", "/api/admin/:path*"].map((source) => ({ source, headers }))];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
