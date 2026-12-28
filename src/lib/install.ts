/**
 * Cài web ra màn hình chính. Chỉ khi mở từ biểu tượng đó, điện thoại mới ẩn hẳn thanh trình duyệt.
 * Android (Chrome) cho web tự mở hộp cài đặt; iPhone thì không, khách phải làm theo hướng dẫn.
 */
type InstallEvent = Event & { prompt(): Promise<unknown> };

let ready: InstallEvent | null = null;

// Chrome chỉ báo một lần sau khi tải trang, nên nghe ngay lúc nạp file (AppShell nạp file này ở mọi trang khách).
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // không để Chrome tự hiện, chờ khách bấm nút
    ready = event as InstallEvent;
  });
}

/** Mở hộp cài đặt của trình duyệt. Trả về false nếu máy không hỗ trợ. */
export async function askInstall(): Promise<boolean> {
  const event = ready;
  ready = null; // mỗi lần báo chỉ dùng được một lần
  if (!event) return false;
  try {
    await event.prompt();
    return true;
  } catch {
    return false;
  }
}

export type Phone = { ios: boolean; inApp: boolean };

export function detectPhone(): Phone {
  const ua = navigator.userAgent;
  return {
    // iPad mới tự nhận là máy Mac, phân biệt bằng màn hình cảm ứng
    ios: /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1),
    // Trình duyệt bên trong Facebook, Messenger, Instagram, Zalo thường không thêm được ra màn hình chính
    inApp: /FBAN|FBAV|FB_IAB|Instagram|Zalo/i.test(ua),
  };
}
