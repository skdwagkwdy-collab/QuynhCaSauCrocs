/**
 * Xác thực 2 lớp bằng mã 6 số (TOTP, RFC 6238), dùng được với Google Authenticator, Microsoft Authenticator,
 * hoặc mục Mật khẩu của iPhone.
 */
import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import qrcode from "qrcode-generator";
import { site } from "@/config/site";
import { db } from "./db";

const STEP_SECONDS = 30;
const RECOVERY_COUNT = 8;
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Khóa ngẫu nhiên 160 bit, viết bằng 32 ký tự base32. */
export const newSecret = () => Array.from(randomBytes(32), (b) => BASE32[b & 31]).join("");

function decodeBase32(secret: string): Buffer {
  let bits = "";
  for (const char of secret) bits += BASE32.indexOf(char).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
}

function codeAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac("sha1", decodeBase32(secret)).update(counter).digest();
  const offset = mac[19] & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** Bước thời gian khớp với mã, hoặc null. Chấp nhận lệch 30 giây mỗi phía vì đồng hồ điện thoại có thể sai. */
export function matchStep(secret: string, code: string): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const now = Math.floor(Date.now() / 1000 / STEP_SECONDS);
  let matched: number | null = null;
  for (const step of [now - 1, now, now + 1]) {
    if (timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code))) matched = step;
  }
  return matched;
}

const hashRecovery = (code: string) => createHash("sha256").update(code).digest("hex");

/** Kiểm tra mã 6 số hoặc mã dự phòng. Mỗi mã chỉ dùng được một lần, kể cả khi gửi cùng lúc. */
export async function useSecondFactor(adminId: string, secret: string, input: string): Promise<boolean> {
  const code = input.replace(/[\s-]/g, "").toLowerCase();
  const step = matchStep(secret, code);
  if (step !== null) {
    const { data, error } = await db()
      .from("admin_users").update({ totp_last_step: step }).eq("id", adminId).lt("totp_last_step", step).select("id");
    if (error) throw new Error(`Không kiểm tra được mã: ${error.message}`);
    return data.length === 1;
  }
  if (!/^[0-9a-f]{16}$/.test(code)) return false;
  const { data, error } = await db()
    .from("admin_recovery_codes").delete().eq("admin_id", adminId).eq("code_hash", hashRecovery(code)).select("admin_id");
  if (error) throw new Error(`Không kiểm tra được mã dự phòng: ${error.message}`);
  return data.length === 1;
}

/** Tạo bộ mã dự phòng mới và bỏ bộ cũ. Mã gốc chỉ trả về một lần này. */
export async function resetRecoveryCodes(adminId: string): Promise<string[]> {
  const codes = Array.from({ length: RECOVERY_COUNT }, () => randomBytes(8).toString("hex"));
  const removed = await db().from("admin_recovery_codes").delete().eq("admin_id", adminId);
  if (removed.error) throw new Error(`Không tạo được mã dự phòng: ${removed.error.message}`);
  const { error } = await db()
    .from("admin_recovery_codes").insert(codes.map((c) => ({ admin_id: adminId, code_hash: hashRecovery(c) })));
  if (error) throw new Error(`Không tạo được mã dự phòng: ${error.message}`);
  return codes.map((c) => c.match(/.{4}/g)!.join("-"));
}

/** Link mở thẳng ứng dụng tạo mã, và hình QR của link đó (đường vẽ SVG). */
export function enrollment(secret: string, username: string) {
  const issuer = encodeURIComponent(site.name);
  const uri = `otpauth://totp/${issuer}:${encodeURIComponent(username)}?secret=${secret}&issuer=${issuer}`;
  const qr = qrcode(0, "M");
  qr.addData(uri);
  qr.make();
  const size = qr.getModuleCount();
  let path = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return { secret, uri, qrPath: path, qrSize: size };
}
export type Enrollment = ReturnType<typeof enrollment>;
