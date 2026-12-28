/**
 * Kết nối Supabase bằng SECRET KEY, có toàn quyền ghi dữ liệu.
 * "server-only" làm build báo lỗi nếu file này bị kéo vào code chạy trên trình duyệt.
 * Không gọi thẳng từ trang hay action khi chưa kiểm tra getAdmin() trong ./auth.
 */
import "server-only";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

/** false khi .env.local chưa điền đủ: trang quản trị hiện hướng dẫn cài đặt thay vì ô đăng nhập. */
export const adminConfigured = Boolean(url && secretKey);

const client =
  url && secretKey
    ? createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;

export function db() {
  if (!client) throw new Error("Chưa điền NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SECRET_KEY trong .env.local");
  return client;
}
