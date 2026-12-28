/**
 * Tạo tài khoản Admin ĐẦU TIÊN ngay trên web, cho người không chạy được `npm run tao-admin`.
 * Chỉ mở khi đủ cả hai điều kiện: máy chủ có biến ADMIN_SETUP_CODE, và chưa có tài khoản Admin nào.
 */
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { adminConfigured, db } from "./db";

const SETUP_CODE_MIN = 12;
const setupCode = process.env.ADMIN_SETUP_CODE?.trim() ?? "";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** So sánh qua mã băm để thời gian trả lời không để lộ mã đúng tới đâu. */
export const isSetupCode = (value: string) =>
  setupCode.length >= SETUP_CODE_MIN && timingSafeEqual(sha256(value.trim()), sha256(setupCode));

export async function setupOpen(): Promise<boolean> {
  if (!adminConfigured || setupCode.length < SETUP_CODE_MIN) return false;
  await io(); // hỏi cơ sở dữ liệu lúc có người mở trang, không phải lúc build
  const { data, error } = await db().from("admin_users").select("id").limit(1);
  if (error) throw new Error(`Không kiểm tra được tài khoản quản trị: ${error.message}`);
  return data.length === 0;
}
