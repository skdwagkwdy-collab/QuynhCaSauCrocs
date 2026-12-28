"use client";

export default function AdminError() {
  return (
    <div className="grid min-h-dvh place-content-center gap-3 px-6 text-center">
      <h1 className="text-xl font-bold">Trang quản trị đang gặp lỗi</h1>
      <p className="max-w-sm text-muted">Có thể website chưa kết nối được cơ sở dữ liệu. Dữ liệu đã lưu không bị ảnh hưởng.</p>
      <button type="button" onClick={() => location.reload()} className="btn mx-auto bg-moss text-white hover:bg-moss-dark">Tải lại trang</button>
    </div>
  );
}
