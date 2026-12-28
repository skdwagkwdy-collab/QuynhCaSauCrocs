import { site } from "@/config/site";
import { usingSampleData } from "@/lib/catalog";

/** Dải nhắc còn thiếu gì. Tự biến mất khi đã điền đủ .env.local. */
export function DemoNotice() {
  const todo = [
    usingSampleData && "sản phẩm, giá và ảnh đang là mẫu",
    !site.zaloPhone && "chưa có số Zalo",
    !site.messengerPage && "chưa có trang Facebook",
  ].filter(Boolean);
  if (todo.length === 0) return null;

  return (
    <p className="bg-ink px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-center text-sm text-white">
      <strong className="font-semibold">Bản xem thử:</strong> {todo.join(", ")}.
    </p>
  );
}
