/** Sao chép chữ vào bộ nhớ tạm. Trả về false nếu trình duyệt không cho phép. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Cách cũ, cho trình duyệt chặn navigator.clipboard (ví dụ trang mở không qua https)
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const copied = document.execCommand("copy");
    box.remove();
    return copied;
  }
}
