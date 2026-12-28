/** Băm và kiểm tra mật khẩu bằng Argon2id (19 MiB, 2 vòng, theo khuyến nghị của OWASP). */
import "server-only";
import { hash, verify } from "@node-rs/argon2";
import options from "./argon2-options.json";

export const PASSWORD_MIN = 10;
/** Chặn chuỗi quá dài, vì băm chuỗi khổng lồ làm máy chủ quá tải. */
export const PASSWORD_MAX = 128;

export const hashPassword = (password: string) => hash(password, options);

let decoy: Promise<string> | undefined;

/**
 * Tên đăng nhập không tồn tại vẫn băm một lần với chuỗi giả, để thời gian trả lời như nhau
 * và người lạ không dò được tên nào có thật.
 */
export async function verifyPassword(passwordHash: string | undefined, password: string): Promise<boolean> {
  decoy ??= hashPassword("khong-phai-mat-khau-that");
  const matches = await verify(passwordHash ?? (await decoy), password);
  return matches && passwordHash !== undefined;
}
