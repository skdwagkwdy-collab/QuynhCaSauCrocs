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
  // Trang quản trị: không cho máy tìm kiếm lưu, không cho website khác nhúng vào khung (chống lừa bấm)
  async headers() {
    const headers = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
    ];
    return ["/admin/:path*", "/api/admin/:path*"].map((source) => ({ source, headers }));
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
