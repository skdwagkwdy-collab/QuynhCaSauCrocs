/** Địa chỉ trang sản phẩm để kèm vào lời nhắn. Bản một file index.html dùng cách khác, xem scripts/mot-file. */
export const productUrl = (origin: string, slug: string): string => `${origin}/san-pham/${slug}`;
