/** Tạo link và lời nhắn cho nút Zalo / Messenger. */
import { site } from "@/config/site";
import { formatPrice } from "./format";
import { productUrl } from "./product-url";
import type { Product } from "./types";

export type ContactProduct = Pick<Product, "slug" | "name" | "price">;

/** Lời nhắn soạn sẵn, giúp shop biết ngay khách hỏi mẫu nào. */
export function buildMessage(origin: string, product?: ContactProduct, size?: string): string {
  if (!product) return "Chào shop, mình cần tư vấn chọn sản phẩm.";
  const sizeText = size ? `, size ${size}` : "";
  return `Chào shop, mình muốn hỏi mua: ${product.name}${sizeText}, giá ${formatPrice(product.price)}.\n${productUrl(origin, product.slug)}`.trimEnd();
}

/** Link zalo.me/số chỉ mở khung chat, không điền sẵn chữ, nên nút Zalo còn sao chép lời nhắn. */
export const zaloHref = () => (site.zaloPhone ? `https://zalo.me/${site.zaloPhone}` : null);

/** m.me hỗ trợ tham số "text" để điền sẵn lời nhắn. */
export const messengerHref = (message: string) =>
  site.messengerPage
    ? `https://m.me/${site.messengerPage}?text=${encodeURIComponent(message)}`
    : null;
