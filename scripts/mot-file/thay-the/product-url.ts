/**
 * Bản một file: chỉ kèm link khi trang đã nằm trên mạng.
 * Mở từ ổ đĩa (file://) hoặc trong khung xem thử thì link vô dụng với shop, nên bỏ.
 */
export function productUrl(_origin: string, slug: string): string {
  if (!location.protocol.startsWith("http") || window.top !== window) return "";
  return `${location.href.split("#")[0]}#/san-pham/${slug}`;
}
