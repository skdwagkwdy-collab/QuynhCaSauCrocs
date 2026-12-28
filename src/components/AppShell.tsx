"use client";

import { useEffect } from "react";

/**
 * Bật service worker (public/sw.js) để khi mất mạng, ứng dụng trên màn hình chính
 * hiện trang báo có nút thử lại thay vì màn hình lỗi trống.
 */
export function AppShell() {
  useEffect(() => {
    // Bản một file index.html không có manifest nên bỏ qua; lúc lập trình cũng không bật.
    const installable = document.querySelector('link[rel="manifest"]');
    if (process.env.NODE_ENV !== "production" || !installable || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Không bật được thì web vẫn chạy bình thường.
    });
  }, []);
  return null;
}
