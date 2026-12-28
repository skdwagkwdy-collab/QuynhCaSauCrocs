/**
 * Thông tin cửa hàng. Đây là nơi DUY NHẤT cần sửa tên shop, số Zalo, trang Facebook.
 * Muốn dùng số Zalo hoặc trang khác mà không sửa code thì điền trong .env.local (xem .env.example).
 */

/** "0912 345 678", "+84 912 345 678" hoặc "zalo.me/0912345678" -> "0912345678" (dạng dùng trong link zalo.me). */
export function normalizeZaloPhone(raw: string): string {
  return raw.replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
}

/** Nhận tên trang ("quynhcasau") hoặc cả link Facebook, trả về phần dùng cho m.me. */
export function normalizeMessengerPage(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  const id = value.match(/profile\.php\?(?:.*&)?id=(\d+)/)?.[1];
  if (id) return id;
  const path = value
    .replace(/^https?:\/\//, "")
    .replace(/^(?:[\w-]+\.)*(?:facebook\.com|fb\.com|m\.me|messenger\.com\/t)\//, "")
    .replace(/[?#].*$/, "")
    .replace(/^@|\/+$/g, "");
  return path.split("/").pop() ?? "";
}

export const site = {
  name: "Quỳnh cá sấu",
  // PHỎNG ĐOÁN: câu giới thiệu này do Claude viết, hãy sửa cho đúng cửa hàng.
  description: "Giày, dép và phụ kiện. Chọn mẫu ưng ý rồi nhắn shop qua Zalo hoặc Messenger.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  zaloPhone: normalizeZaloPhone(process.env.NEXT_PUBLIC_ZALO_PHONE || "0941426994"),
  messengerPage: normalizeMessengerPage(
    process.env.NEXT_PUBLIC_MESSENGER_PAGE || "https://www.facebook.com/profile.php?id=61557087935661",
  ),
};
