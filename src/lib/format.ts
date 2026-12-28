const vnd = new Intl.NumberFormat("vi-VN");

/** 1290000 -> "1.290.000 ₫" (dấu cách không ngắt dòng) */
export const formatPrice = (price: number) => `${vnd.format(price)}\u00a0₫`;

/** Bỏ dấu và viết thường để tìm "dep" vẫn ra "Dép". */
export const removeAccents = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();

/** ["38","39","40"] -> "Size 38–40"; ["95 cm","105 cm"] -> "Size 95 cm–105 cm" */
export function summarizeSizes(sizes: string[]): string {
  if (sizes.length === 0) return "Không chia size";
  if (sizes.length === 1) return `Size ${sizes[0]}`;
  return `Size ${sizes[0]}–${sizes[sizes.length - 1]}`;
}

/** So sánh size: "9" < "10", chữ đứng sau số. */
export const compareSizes = (a: string, b: string) => a.localeCompare(b, "vi", { numeric: true });
