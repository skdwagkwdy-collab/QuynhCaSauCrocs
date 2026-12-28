/** Đọc dữ liệu cho trang quản trị. Khác với src/lib/catalog.ts: luôn mới nhất và gồm cả sản phẩm đang ẩn. */
import "server-only";
import { requireAdmin } from "./auth";
import { db } from "./db";
import type { AdminCategory, AdminProduct, AdminProductRow } from "./types";

const bySortOrder = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;

export async function getSecurity(): Promise<{ username: string; twoFactor: boolean; recoveryLeft: number; devices: number }> {
  const admin = await requireAdmin();
  const [user, codes, sessions] = await Promise.all([
    db().from("admin_users").select("totp_secret").eq("id", admin.id).single<{ totp_secret: string | null }>(),
    db().from("admin_recovery_codes").select("*", { count: "exact", head: true }).eq("admin_id", admin.id),
    db().from("admin_sessions").select("*", { count: "exact", head: true }).eq("admin_id", admin.id).gt("expires_at", new Date().toISOString()),
  ]);
  const error = user.error ?? codes.error ?? sessions.error;
  if (error) throw new Error(`Không đọc được thông tin bảo mật: ${error.message}`);
  return { username: admin.username, twoFactor: user.data!.totp_secret !== null, recoveryLeft: codes.count ?? 0, devices: sessions.count ?? 0 };
}

export async function listCategories(): Promise<AdminCategory[]> {
  await requireAdmin();
  const { data, error } = await db()
    .from("categories")
    .select("id, name, products(count)")
    .order("sort_order")
    .order("created_at")
    .overrideTypes<{ id: string; name: string; products: { count: number }[] }[], { merge: false }>();
  if (error) throw new Error(`Không đọc được danh mục: ${error.message}`);
  return data.map((c) => ({ id: c.id, name: c.name, productCount: c.products[0]?.count ?? 0 }));
}

export async function listProducts(): Promise<AdminProductRow[]> {
  await requireAdmin();
  type Row = {
    id: string; name: string; price: number; is_active: boolean; category_id: string;
    category: { name: string }; images: { url: string; sort_order: number }[];
  };
  const { data, error } = await db()
    .from("products")
    .select("id, name, price, is_active, category_id, category:categories!inner(name), images:product_images(url, sort_order)")
    .order("created_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Không đọc được sản phẩm: ${error.message}`);
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    isActive: p.is_active,
    categoryId: p.category_id,
    categoryName: p.category.name,
    cover: p.images.sort(bySortOrder)[0]?.url ?? null,
  }));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  type Row = {
    id: string; slug: string; name: string; description: string; price: number; is_active: boolean;
    category_id: string; updated_at: string;
    images: { url: string; alt: string; sort_order: number }[];
    sizes: { label: string; sort_order: number }[];
  };
  const { data, error } = await db()
    .from("products")
    .select(
      `id, slug, name, description, price, is_active, category_id, updated_at,
       images:product_images(url, alt, sort_order), sizes:product_sizes(label, sort_order)`,
    )
    .eq("id", id)
    .maybeSingle<Row>();
  if (error) throw new Error(`Không đọc được sản phẩm: ${error.message}`);
  return (
    data && {
      id: data.id,
      slug: data.slug,
      name: data.name,
      description: data.description,
      price: data.price,
      isActive: data.is_active,
      categoryId: data.category_id,
      updatedAt: data.updated_at,
      images: data.images.sort(bySortOrder).map(({ url, alt }) => ({ url, alt })),
      sizes: data.sizes.sort(bySortOrder).map((s) => s.label),
    }
  );
}

export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
