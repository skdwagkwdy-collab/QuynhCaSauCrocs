"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ContactProduct } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { BackIcon } from "./Icons";

/** Chọn size rồi nhắn shop. Size đã chọn được đưa vào lời nhắn. */
export function SizeAndContact({ product, sizes }: { product: ContactProduct; sizes: string[] }) {
  const router = useRouter();
  const [size, setSize] = useState<string>();
  return (
    <>
      {sizes.length > 0 && (
        <fieldset className="mt-7">
          <legend className="font-semibold">Chọn size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((s) => (
              <label key={s} className="chip">
                <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} className="sr-only" />
                {s}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Chưa chắc size? Cứ nhắn shop để được tư vấn.</p>
        </fieldset>
      )}
      {/* Điện thoại: thanh nổi ở đáy, có cả nút quay lại vì chế độ toàn màn hình không có nút của trình duyệt */}
      <div data-contact-bar className="max-md:glass max-md:floating-bar flex items-center gap-2 md:mt-7">
        <button
          type="button"
          aria-label="Quay lại"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/san-pham"))}
          className="grid size-13 shrink-0 place-items-center rounded-full bg-ink/8 active:scale-95 md:hidden"
        >
          <BackIcon />
        </button>
        <div className="min-w-0 flex-1">
          <ContactButtons product={product} size={size} />
        </div>
      </div>
    </>
  );
}
