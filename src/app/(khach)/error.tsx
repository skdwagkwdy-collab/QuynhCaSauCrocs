"use client";

/** Hiện khi trang gặp lỗi, ví dụ mất kết nối Supabase. */
export default function ErrorPage() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Trang đang gặp trục trặc</h1>
      <p className="mt-2 text-muted">Bạn thử tải lại trang sau ít phút nhé.</p>
      <button type="button" onClick={() => window.location.reload()} className="btn mt-6 bg-moss text-white hover:bg-moss-dark">
        Tải lại trang
      </button>
    </div>
  );
}
