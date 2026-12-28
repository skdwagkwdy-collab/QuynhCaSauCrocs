/** POST /api/admin/anh: tải một ảnh sản phẩm lên, trả về { url }. Chỉ Admin gọi được. */
import { getAdmin } from "@/lib/admin/auth";
import { detectImageType, MAX_IMAGE_BYTES, storeImage } from "@/lib/admin/images";

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Chặn website khác mượn trình duyệt của Admin để gửi yêu cầu (CSRF)
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, "Yêu cầu không hợp lệ.");

  if (!(await getAdmin())) return fail(401, "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.");

  const tooBig = "Ảnh lớn quá 4 MB.";
  const length = Number(request.headers.get("content-length"));
  if (!length) return fail(411, "Yêu cầu không hợp lệ.");
  if (length > MAX_IMAGE_BYTES) return fail(413, tooBig);

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) return fail(413, tooBig);
  const type = detectImageType(bytes);
  if (!type) return fail(415, "File này không phải ảnh JPG, PNG hoặc WebP.");

  try {
    return Response.json({ url: await storeImage(bytes, type) });
  } catch (error) {
    console.error("[quản trị]", error);
    return fail(502, "Chưa lưu được ảnh. Hãy thử lại.");
  }
}
