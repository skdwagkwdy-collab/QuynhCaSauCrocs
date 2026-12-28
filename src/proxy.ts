/**
 * Lớp chặn đầu tiên: chưa có cookie phiên thì chuyển ngay về trang đăng nhập.
 * Đây chỉ là lớp ngoài. Kiểm tra phiên thật nằm trong src/lib/admin/auth.ts, ở từng trang, action và API.
 */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin/session-cookie";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE) || request.nextUrl.pathname === "/admin/dang-nhap") {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/dang-nhap", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
