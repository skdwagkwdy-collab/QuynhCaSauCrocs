/* eslint-disable @next/next/no-img-element -- ảnh nhỏ trong trang quản trị, có cả ảnh chưa tải lên (blob:) nên không qua next/image */
export function Thumb({ src, className }: { src: string | null; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-xl bg-tile ${className}`}>
      {src && <img src={src} alt="" loading="lazy" className="size-full object-cover" />}
    </span>
  );
}
