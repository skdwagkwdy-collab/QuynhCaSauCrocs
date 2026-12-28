"use client";

import { useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { ProductPhoto } from "./ProductPhoto";

/** Ảnh sản phẩm: vuốt ngang để xem, hoặc bấm ảnh nhỏ bên dưới. */
export function Gallery({ images }: { images: ProductImage[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  if (images.length === 0) return <ProductPhoto sizes="50vw" className="rounded-3xl" />;

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="min-w-0">
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Ảnh sản phẩm, vuốt ngang để xem thêm"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl bg-paper [scrollbar-width:none]"
      >
        {images.map((img, i) => (
          <li key={img.url} className="w-full shrink-0 snap-center snap-always">
            <ProductPhoto image={img} sizes="(min-width: 768px) 50vw, 100vw" eager={i === 0} className="bg-paper" />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
          {images.map((img, i) => (
            <li key={img.url} className="w-16 shrink-0 md:w-20">
              <button
                type="button"
                aria-label={`Xem ảnh ${i + 1}: ${img.alt}`}
                aria-pressed={i === index}
                onClick={() => show(i)}
                className="block w-full overflow-hidden rounded-2xl border-2 border-paper aria-pressed:border-moss"
              >
                <ProductPhoto image={{ ...img, alt: "" }} sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
