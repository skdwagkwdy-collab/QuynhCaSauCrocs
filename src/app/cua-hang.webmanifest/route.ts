import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/**
 * Manifest: cho Android và iPhone biết tên, biểu tượng và cách mở khi lưu ra màn hình chính.
 * display "standalone" = không có thanh địa chỉ và nút của trình duyệt.
 */
export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/",
    name: site.name,
    short_name: site.name,
    description: site.description,
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eef0f0",
    theme_color: "#eef0f0",
    icons: [
      { src: "/bieu-tuong/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/bieu-tuong/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/bieu-tuong/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
