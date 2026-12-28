/**
 * Nơi lấy dữ liệu sản phẩm. Mọi trang chỉ gọi các hàm ở đây:
 *  - đã điền Supabase trong .env.local -> đọc từ Supabase
 *  - chưa điền -> dùng dữ liệu mẫu trong src/data/sample-data.ts
 *
 * Kết quả được lưu đệm khoảng 1 phút. Trang quản trị có thể gọi revalidateTag(CATALOG_TAG, "max")
 * sau khi lưu để trang bán hàng cập nhật sớm hơn.
 */
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { sampleCategories, sampleProducts } from "@/data/sample-data";
import { compareSizes } from "./format";
import type { Category, Product } from "./types";

export const CATALOG_TAG = "catalog";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** true khi web đang chạy bằng dữ liệu mẫu. */
export const usingSampleData = !url || !key;

const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

/** Dạng dữ liệu Supabase trả về cho câu truy vấn trong getProducts. */
type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  images: { url: string; alt: string; sort_order: number }[];
  sizes: { label: string; sort_order: number }[];
};

const bySortOrder = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  if (!supabase) return sampleCategories;
  const { data, error } = await supabase.from("categories").select("id, slug, name").order("sort_order");
  if (error) throw new Error(`Không đọc được danh mục từ Supabase: ${error.message}`);
  return data;
}

/**
 * Tất cả sản phẩm đang bán, mới nhất trước. Việc lọc làm trong src/lib/filters.ts.
 * Cách này gọn và nhanh với vài trăm sản phẩm. Supabase mặc định trả tối đa 1000 dòng mỗi lần đọc.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  if (!supabase) return sampleProducts;
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, slug, name, description, price,
       category:categories!inner(id, slug, name),
       images:product_images(url, alt, sort_order),
       sizes:product_sizes(label, sort_order)`,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .overrideTypes<ProductRow[], { merge: false }>();
  if (error) throw new Error(`Không đọc được sản phẩm từ Supabase: ${error.message}`);

  return data.map((row) => ({
    ...row,
    images: row.images.sort(bySortOrder).map(({ url, alt }) => ({ url, alt: alt || row.name })),
    // Cùng thứ tự thì xếp theo size nhỏ đến lớn
    sizes: row.sizes.sort((a, b) => bySortOrder(a, b) || compareSizes(a.label, b.label)).map((s) => s.label),
  }));
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}
