/** Kho ảnh sản phẩm trong Supabase Storage. */
import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

const BUCKET = "anh-san-pham";
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Nhận dạng ảnh bằng các byte đầu file, không tin tên file hay kiểu do trình duyệt khai báo. */
export function detectImageType(bytes: Uint8Array): { mime: string; ext: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return { mime: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

/** Lưu ảnh với tên ngẫu nhiên, trả về địa chỉ công khai. */
export async function storeImage(bytes: Uint8Array, type: { mime: string; ext: string }): Promise<string> {
  const path = `${randomUUID()}.${type.ext}`;
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(path, bytes, { contentType: type.mime, cacheControl: "31536000" });
  if (error) throw new Error(`Không lưu được ảnh: ${error.message}`);
  return publicPrefix() + path;
}

const publicPrefix = () => db().storage.from(BUCKET).getPublicUrl("").data.publicUrl.replace(/\/*$/, "/");

/** Chỉ nhận ảnh trong kho của shop hoặc ảnh mẫu đi kèm web, không nhận link ảnh lạ. */
export const isShopImage = (url: string) =>
  /^\/anh-mau\/[a-z0-9-]+\.svg$/.test(url) ||
  (url.startsWith(publicPrefix()) && /^[a-z0-9-]+\.(jpg|png|webp)$/.test(url.slice(publicPrefix().length)));

/** Xóa file ảnh không còn dùng. Lỗi ở đây chỉ để lại file thừa, nên ghi log chứ không báo hỏng thao tác. */
export async function removeImages(urls: string[]) {
  const prefix = publicPrefix();
  const paths = urls.filter((u) => u.startsWith(prefix)).map((u) => u.slice(prefix.length));
  if (paths.length === 0) return;
  const { error } = await db().storage.from(BUCKET).remove(paths);
  if (error) console.error("Không xóa được ảnh thừa:", error.message);
}
