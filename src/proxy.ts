/**
 * Lớp chặn đầu tiên: chưa có cookie phiên thì chuyển ngay về trang đăng nhập.
 * Đây chỉ là lớp ngoài. Kiểm tra phiên thật nằm trong src/lib/admin/auth.ts, ở từng trang, action và API.
 */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin/session-cookie";

/** Hai trang duy nhất mở được khi chưa đăng nhập. */
const PUBLIC_PAGES = ["/admin/dang-nhap", "/admin/tao-tai-khoan"];

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE) || PUBLIC_PAGES.includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/dang-nhap", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
