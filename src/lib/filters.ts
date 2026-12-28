/**
 * Bộ lọc sản phẩm. Trạng thái lọc nằm hết trên địa chỉ trang, nên khách có thể
 * gửi link đã lọc cho người khác, và nút Quay lại của trình duyệt hoạt động đúng.
 *   /san-pham?danh-muc=giay&size=39&size=40&gia-tu=300000&gia-den=800000&q=sneaker
 */
import { compareSizes, removeAccents } from "./format";
import type { Product } from "./types";

export type Filters = {
  category: string;
  sizes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  query: string;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const toPrice = (v: string) => (/^\d{1,10}$/.test(v) ? Number(v) : null);

/** Đọc bộ lọc từ địa chỉ trang. Giá trị sai định dạng bị bỏ qua. */
export function parseFilters(params: RawParams): Filters {
  const size = params.size;
  return {
    category: first(params["danh-muc"]),
    sizes: [...new Set(Array.isArray(size) ? size : size ? [size] : [])],
    minPrice: toPrice(first(params["gia-tu"])),
    maxPrice: toPrice(first(params["gia-den"])),
    query: first(params.q).trim().slice(0, 100),
  };
}

/** Ngược lại với parseFilters: tạo địa chỉ trang từ bộ lọc. */
export function filtersToHref(f: Filters): string {
  const p = new URLSearchParams();
  if (f.query) p.set("q", f.query);
  if (f.category) p.set("danh-muc", f.category);
  f.sizes.forEach((s) => p.append("size", s));
  if (f.minPrice !== null) p.set("gia-tu", String(f.minPrice));
  if (f.maxPrice !== null) p.set("gia-den", String(f.maxPrice));
  const qs = p.toString();
  return qs ? `/san-pham?${qs}` : "/san-pham";
}

export function filterProducts(products: Product[], f: Filters): Product[] {
  const words = removeAccents(f.query).split(/\s+/).filter(Boolean);
  return products.filter((p) => {
    if (f.category && p.category.slug !== f.category) return false;
    // Chọn nhiều size: có ít nhất một size trùng là được.
    if (f.sizes.length && !f.sizes.some((s) => p.sizes.includes(s))) return false;
    if (f.minPrice !== null && p.price < f.minPrice) return false;
    if (f.maxPrice !== null && p.price > f.maxPrice) return false;
    const name = removeAccents(p.name);
    return words.every((w) => name.includes(w));
  });
}

/** Các size để chọn trong bộ lọc, chỉ lấy của danh mục đang xem. */
export function availableSizes(products: Product[], category: string): string[] {
  const inCategory = products.filter((p) => !category || p.category.slug === category);
  return [...new Set(inCategory.flatMap((p) => p.sizes))].sort(compareSizes);
}
