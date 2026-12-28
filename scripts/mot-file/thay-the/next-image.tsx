import images from "anh-nhung-san";

type Props = {
  src: string; alt: string; className?: string; loading?: "eager" | "lazy";
  // Các thuộc tính chỉ Next.js mới dùng
  fill?: boolean; sizes?: string; unoptimized?: boolean; fetchPriority?: "high";
};

/** Ảnh trong public/anh-mau được nhúng sẵn trong file; ảnh khác giữ nguyên địa chỉ. */
export default function Image({ src, alt, className }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={images[src] ?? src} alt={alt} className={`absolute inset-0 size-full ${className ?? ""}`} />;
}
