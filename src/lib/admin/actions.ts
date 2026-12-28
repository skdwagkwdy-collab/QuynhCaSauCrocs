"use server";
/**
 * Mọi thao tác ghi dữ liệu của trang quản trị.
 * Mỗi hàm ở đây là một địa chỉ mà người ngoài có thể gọi thẳng, nên hàm nào cũng tự kiểm tra
 * phiên đăng nhập và dữ liệu gửi lên. Next.js chặn sẵn yêu cầu gửi từ website khác (so Origin với Host).
 */
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CATALOG_TAG } from "@/lib/catalog";
import { removeAccents } from "@/lib/format";
import { createSession, destroyAllSessions, destroySession, getAdmin } from "./auth";
import { isUuid } from "./data";
import { adminConfigured, db } from "./db";
import { isShopImage, removeImages } from "./images";
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN, verifyPassword } from "./password";
import { isSetupCode, setupOpen } from "./setup";
import { LIMITS, type ActionResult, type ProductInput } from "./types";

const EXPIRED: ActionResult = {
  error: "Phiên đăng nhập đã hết hạn. Mở /admin ở một tab khác, đăng nhập lại rồi quay về đây bấm lại.",
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Ghi chi tiết lỗi vào log máy chủ, chỉ báo câu ngắn gọn ra giao diện. */
function failed(what: string, error: { message: string }): ActionResult {
  console.error(`[quản trị] ${what}:`, error.message);
  return { error: `${what}. Hãy thử lại sau ít phút.` };
}

/** "Giày lười" -> "giay-luoi" */
const slugify = (name: string) =>
  removeAccents(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

/* ---------- Đăng nhập ---------- */

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  if (!adminConfigured) return { error: "Website chưa nối Supabase." };
  const username = text(form.get("username")).toLowerCase();
  const password = form.get("password");
  const wrong = { error: "Tên đăng nhập hoặc mật khẩu không đúng." };
  if (!username || typeof password !== "string" || !password) return { error: "Nhập tên đăng nhập và mật khẩu." };
  if (username.length > 40 || password.length > PASSWORD_MAX) return wrong;

  // Địa chỉ mạng có thể bị giả tùy nơi đặt web, nên giới hạn chính vẫn là theo tên đăng nhập.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "khong-ro";
  const { data: allowed, error: limitError } = await db().rpc("admin_login_begin", { p_username: username, p_ip: ip });
  if (limitError) return failed("Chưa đăng nhập được", limitError);
  if (!allowed) return { error: "Đã thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." };

  const { data: user, error } = await db()
    .from("admin_users")
    .select("id, password_hash, is_active")
    .eq("username", username)
    .maybeSingle<{ id: string; password_hash: string; is_active: boolean }>();
  if (error) return failed("Chưa đăng nhập được", error);
  const ok = await verifyPassword(user?.password_hash, password);
  if (!ok || !user?.is_active) return wrong;

  await db().from("admin_login_attempts").delete().eq("username", username);
  await destroySession(); // bỏ phiên cũ của trình duyệt này, nếu có
  await createSession(user.id);
  redirect("/admin");
}

/** Tạo tài khoản Admin đầu tiên. Điều kiện mở nằm trong ./setup, và được kiểm tra lại ở đây. */
export async function createFirstAdmin(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  if (!(await setupOpen())) return { error: "Web đã có tài khoản quản trị. Hãy mở /admin để đăng nhập." };
  const code = form.get("code");
  const username = text(form.get("username")).toLowerCase();
  const password = form.get("password");
  if (typeof code !== "string" || typeof password !== "string") return { error: "Nhập đủ các ô." };
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    return { error: "Tên đăng nhập dài 3 đến 40 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang, gạch dưới." };
  }
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    return { error: `Mật khẩu cần từ ${PASSWORD_MIN} đến ${PASSWORD_MAX} ký tự.` };
  }
  if (password !== form.get("confirm")) return { error: "Hai lần nhập mật khẩu không giống nhau." };

  // Dùng chung giới hạn với đăng nhập, để người lạ không dò được mã cài đặt.
  const { data: allowed, error: limitError } = await db().rpc("admin_login_begin", { p_username: "(tao-tai-khoan)", p_ip: "tao-tai-khoan" });
  if (limitError) return failed("Chưa tạo được tài khoản", limitError);
  if (!allowed) return { error: "Đã thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." };
  if (code.length > PASSWORD_MAX || !isSetupCode(code)) return { error: "Mã cài đặt không đúng." };

  const { data: user, error } = await db()
    .from("admin_users")
    .insert({ username, password_hash: await hashPassword(password) })
    .select("id")
    .single<{ id: string }>();
  if (error) return failed("Chưa tạo được tài khoản", error);
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/dang-nhap");
}

export async function changePassword(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return EXPIRED;
  const current = form.get("current");
  const next = form.get("next");
  if (typeof current !== "string" || typeof next !== "string") return { error: "Nhập đủ các ô." };
  if (next.length < PASSWORD_MIN) return { error: `Mật khẩu mới cần ít nhất ${PASSWORD_MIN} ký tự.` };
  if (next.length > PASSWORD_MAX || current.length > PASSWORD_MAX) return { error: "Mật khẩu quá dài." };
  if (next !== form.get("confirm")) return { error: "Hai lần nhập mật khẩu mới không giống nhau." };

  // Dùng chung giới hạn với đăng nhập, để người mượn máy không dò được mật khẩu cũ ở đây.
  const { data: allowed, error: limitError } = await db().rpc("admin_login_begin", { p_username: admin.username, p_ip: "doi-mat-khau" });
  if (limitError) return failed("Chưa đổi được mật khẩu", limitError);
  if (!allowed) return { error: "Đã thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." };

  const { data: user, error: readError } = await db()
    .from("admin_users").select("password_hash").eq("id", admin.id).single<{ password_hash: string }>();
  if (readError) return failed("Chưa đổi được mật khẩu", readError);
  if (!(await verifyPassword(user.password_hash, current))) return { error: "Mật khẩu hiện tại không đúng." };

  const { error } = await db().from("admin_users").update({ password_hash: await hashPassword(next) }).eq("id", admin.id);
  if (error) return failed("Chưa đổi được mật khẩu", error);
  await db().from("admin_login_attempts").delete().eq("username", admin.username);
  await destroyAllSessions(admin.id);
  await createSession(admin.id);
  return { ok: true };
}

/* ---------- Sản phẩm ---------- */

/** Kiểm tra lại toàn bộ dữ liệu từ biểu mẫu. Trả về câu báo lỗi, hoặc dữ liệu đã làm sạch. */
function parseProduct(input: ProductInput): string | ProductInput {
  const name = text(input?.name);
  const description = text(input?.description);
  if (!name) return "Nhập tên sản phẩm.";
  if (name.length > LIMITS.name) return `Tên sản phẩm dài quá ${LIMITS.name} ký tự.`;
  if (description.length > LIMITS.description) return `Mô tả dài quá ${LIMITS.description} ký tự.`;
  if (!Number.isInteger(input.price) || input.price < 0 || input.price > LIMITS.price) return "Nhập giá bán hợp lệ.";
  if (!isUuid(input.categoryId)) return "Chọn danh mục.";
  if (!Array.isArray(input.images) || input.images.length > LIMITS.images) return `Mỗi sản phẩm tối đa ${LIMITS.images} ảnh.`;
  if (!Array.isArray(input.sizes) || input.sizes.length > LIMITS.sizes) return `Mỗi sản phẩm tối đa ${LIMITS.sizes} size.`;

  const images = input.images.map((i) => ({ url: text(i?.url), alt: text(i?.alt).slice(0, LIMITS.alt) }));
  if (!images.every((i) => isShopImage(i.url))) return "Có ảnh không hợp lệ. Xóa ảnh đó rồi tải lại.";
  const sizes = [...new Set(input.sizes.map(text))];
  if (sizes.some((s) => !s || s.length > LIMITS.size)) return `Size không được trống hoặc dài quá ${LIMITS.size} ký tự.`;

  return { name, description, price: input.price, isActive: input.isActive === true, categoryId: input.categoryId, images, sizes };
}

/** id = null: thêm mới. */
export async function saveProduct(id: string | null, input: ProductInput): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  if (id !== null && !isUuid(id)) return { error: "Không tìm thấy sản phẩm." };
  const p = parseProduct(input);
  if (typeof p === "string") return { error: p };

  const { data: unusedUrls, error } = await db().rpc("admin_save_product", {
    p_id: id,
    p_data: {
      slug: slugify(p.name) || "san-pham", // chỉ dùng khi thêm mới
      name: p.name,
      description: p.description,
      price: p.price,
      is_active: p.isActive,
      category_id: p.categoryId,
      images: p.images,
      sizes: p.sizes,
    },
  });
  if (error?.code === "P0002") return { error: "Sản phẩm này đã bị xóa." };
  if (error?.code === "23503") return { error: "Danh mục đã chọn không còn. Hãy chọn danh mục khác." };
  if (error) return failed("Chưa lưu được sản phẩm", error);

  await removeImages(unusedUrls ?? []);
  updateTag(CATALOG_TAG); // trang bán hàng hiện nội dung mới ngay
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  if (!isUuid(id)) return { error: "Không tìm thấy sản phẩm." };

  const { data: images, error: readError } = await db().from("product_images").select("url").eq("product_id", id);
  if (readError) return failed("Chưa xóa được sản phẩm", readError);
  const { error } = await db().from("products").delete().eq("id", id); // ảnh và size xóa theo (on delete cascade)
  if (error) return failed("Chưa xóa được sản phẩm", error);

  await removeImages(images.map((i) => i.url as string));
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/** Ẩn hoặc hiện nhanh từ danh sách. */
export async function setProductActive(id: string, isActive: boolean): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  if (!isUuid(id)) return { error: "Không tìm thấy sản phẩm." };
  const { error } = await db()
    .from("products")
    .update({ is_active: isActive === true, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return failed("Chưa đổi được trạng thái", error);
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/* ---------- Danh mục ---------- */

/** id = null: thêm mới. Khi đổi tên, địa chỉ danh mục giữ nguyên để link cũ vẫn mở được. */
export async function saveCategory(id: string | null, rawName: string): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  const name = text(rawName);
  if (!name || name.length > 60) return { error: "Tên danh mục cần từ 1 đến 60 ký tự." };

  if (id !== null) {
    if (!isUuid(id)) return { error: "Không tìm thấy danh mục." };
    const { error } = await db().from("categories").update({ name }).eq("id", id);
    if (error) return failed("Chưa lưu được danh mục", error);
  } else {
    const { data: last, error: readError } = await db()
      .from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle<{ sort_order: number }>();
    if (readError) return failed("Chưa thêm được danh mục", readError);
    const { error } = await db()
      .from("categories")
      .insert({ name, slug: slugify(name) || "danh-muc", sort_order: (last?.sort_order ?? -1) + 1 });
    if (error?.code === "23505") return { error: "Đã có danh mục trùng tên này." };
    if (error) return failed("Chưa thêm được danh mục", error);
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  if (!isUuid(id)) return { error: "Không tìm thấy danh mục." };
  const { error } = await db().from("categories").delete().eq("id", id);
  if (error?.code === "23503") return { error: "Danh mục này còn sản phẩm. Hãy chuyển hoặc xóa các sản phẩm đó trước." };
  if (error) return failed("Chưa xóa được danh mục", error);
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/** Đổi thứ tự hiển thị trên trang bán hàng. */
export async function moveCategory(id: string, direction: "up" | "down"): Promise<ActionResult> {
  if (!(await getAdmin())) return EXPIRED;
  const { data, error } = await db()
    .from("categories").select("id, sort_order").order("sort_order").order("created_at")
    .overrideTypes<{ id: string; sort_order: number }[], { merge: false }>();
  if (error) return failed("Chưa đổi được thứ tự", error);

  const from = data.findIndex((c) => c.id === id);
  const to = from + (direction === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= data.length) return { ok: true };
  const ordered = [...data];
  [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
  const updates = await Promise.all(
    ordered.flatMap((c, i) => (c.sort_order === i ? [] : [db().from("categories").update({ sort_order: i }).eq("id", c.id)])),
  );
  const bad = updates.find((u) => u.error);
  if (bad?.error) return failed("Chưa đổi được thứ tự", bad.error);
  updateTag(CATALOG_TAG);
  return { ok: true };
}
