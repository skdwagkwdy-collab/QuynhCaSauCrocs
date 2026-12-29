"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const EVERY = 15_000;

/**
 * Tự cập nhật trang đang mở khi shop đăng hoặc sửa sản phẩm, khách không cần tải lại.
 * Hỏi máy chủ mỗi 15 giây khi trang đang hiện trên màn hình, và ngay khi khách quay lại trang.
 * Chỉ lấy lại nội dung khi có thay đổi, nên size đang chọn và chỗ đang xem được giữ nguyên.
 */
export function LiveUpdate({ version }: { version: string }) {
  const router = useRouter();

  useEffect(() => {
    // Bản một file index.html không có máy chủ (và không có manifest) nên bỏ qua.
    if (!document.querySelector('link[rel="manifest"]')) return;
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/phien-ban", { cache: "no-store" });
        if (!response.ok) return;
        const latest = (await response.json()) as { version: string };
        // Vẫn khác thì lần sau hỏi lại, nên không bao giờ kẹt ở bản cũ.
        if (!stopped && latest.version !== version) router.refresh();
      } catch {
        // Mất mạng: giữ nguyên trang đang xem, lần sau thử lại.
      }
    };
    check();
    const timer = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check); // iPhone mở lại trang bằng nút quay lại
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [router, version]);

  return null;
}
