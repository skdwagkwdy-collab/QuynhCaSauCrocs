/**
 * Phiên đăng nhập của Admin.
 *  - Cookie chứa một mã ngẫu nhiên 256 bit, HttpOnly nên JavaScript trong trang không đọc được.
 *  - Cơ sở dữ liệu chỉ lưu mã băm SHA-256, và có thể thu hồi phiên bất cứ lúc nào (khác với JWT).
 *
 * QUY TẮC: mọi trang, action và API quản trị đều phải gọi requireAdmin() hoặc getAdmin() trước khi làm gì khác.
 */
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminConfigured, db } from "./db";
import { SESSION_COOKIE } from "./session-cookie";

const SESSION_DAYS = 7;

export type Admin = { id: string; username: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Admin đang đăng nhập, hoặc null. cache(): mỗi lượt mở trang chỉ hỏi cơ sở dữ liệu một lần. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !adminConfigured) return null;
  await io(); // giờ hiện tại phải lấy lúc có người mở trang, không lấy lúc Next.js dựng trang trước

  const { data, error } = await db()
    .from("admin_sessions")
    .select("admin:admin_users!inner(id, username, is_active)")
    .eq("token_hash", hashToken(token))
    .gt("expires_at", new Date().toISOString())
    .maybeSingle<{ admin: Admin & { is_active: boolean } }>();
  if (error) throw new Error(`Không kiểm tra được phiên đăng nhập: ${error.message}`);
  if (!data?.admin.is_active) return null;
  return { id: data.admin.id, username: data.admin.username };
});

/** Dùng trong trang: chưa đăng nhập thì chuyển về trang đăng nhập. */
export async function requireAdmin(): Promise<Admin> {
  return (await getAdmin()) ?? redirect("/admin/dang-nhap");
}

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await db().from("admin_sessions").delete().lt("expires_at", new Date().toISOString()); // dọn phiên cũ
  const { error } = await db()
    .from("admin_sessions")
    .insert({ token_hash: hashToken(token), admin_id: adminId, expires_at: expires.toISOString() });
  if (error) throw new Error(`Không tạo được phiên đăng nhập: ${error.message}`);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Bản chạy thật luôn cần https. Riêng "npm run dev" chạy ở http://localhost nên tắt.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** Đăng xuất: xóa phiên trong cơ sở dữ liệu rồi mới xóa cookie. */
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const { error } = await db().from("admin_sessions").delete().eq("token_hash", hashToken(token));
    if (error) throw new Error(`Không đăng xuất được: ${error.message}`);
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

/** Đăng xuất mọi thiết bị (dùng khi đổi mật khẩu). */
export async function destroyAllSessions(adminId: string) {
  const { error } = await db().from("admin_sessions").delete().eq("admin_id", adminId);
  if (error) throw new Error(`Không thu hồi được phiên đăng nhập: ${error.message}`);
}
