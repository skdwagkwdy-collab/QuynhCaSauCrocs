/** Chạy trên trình duyệt: thu nhỏ ảnh chụp từ điện thoại rồi tải lên máy chủ. */

const MAX_SIDE = 1600;

/** Thu nhỏ về cạnh dài tối đa 1600px, xuất JPEG. Ảnh 5 đến 10 MB còn khoảng vài trăm KB, và bỏ luôn vị trí chụp (GPS). */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error(`Không đọc được ảnh “${file.name}”. Hãy dùng ảnh JPG, PNG hoặc WebP.`);
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG không có nền trong suốt
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không xử lý được ảnh này."))), "image/jpeg", 0.85),
  );
}

export async function uploadImage(file: File): Promise<string> {
  const response = await fetch("/api/admin/anh", { method: "POST", body: await shrink(file) }).catch((e: Error) => {
    throw e instanceof TypeError ? new Error("Mất kết nối khi tải ảnh. Hãy thử lại.") : e;
  });
  const result = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!result.url) throw new Error(result.error ?? "Chưa tải được ảnh. Hãy thử lại.");
  return result.url;
}
