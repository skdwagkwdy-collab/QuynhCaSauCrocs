import Image from "next/image";
import type { ProductImage } from "@/lib/types";

type Props = {
  image?: ProductImage;
  /** Bề ngang ảnh theo màn hình, giúp trình duyệt tải đúng cỡ. */
  sizes: string;
  /** Ảnh nằm ngay đầu trang: tải trước. */
  eager?: boolean;
  className?: string;
};

/** Ảnh vuông của sản phẩm trên nền xám nhạt. Ảnh thật dạng nào cũng được cắt vừa khung vuông. */
export function ProductPhoto({ image, sizes, eager, className = "" }: Props) {
  return (
    <div className={`relative aspect-square overflow-hidden bg-tile ${className}`}>
      {image ? (
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          unoptimized={image.url.endsWith(".svg")}
          className="object-cover"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-sm text-muted">Chưa có ảnh</span>
      )}
    </div>
  );
}
