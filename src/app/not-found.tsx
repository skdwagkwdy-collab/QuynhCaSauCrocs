import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Không tìm thấy trang này</h1>
      <p className="mt-2 text-muted">Có thể sản phẩm đã ngừng bán hoặc đường link bị thiếu ký tự.</p>
      <Link href="/san-pham" className="btn mt-6 bg-moss text-white hover:bg-moss-dark">Xem tất cả sản phẩm</Link>
    </div>
  );
}
