import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";

/** Khung của các trang phải đăng nhập. Mỗi trang tự gọi requireAdmin() vì layout không chạy lại khi chuyển trang. */
export default function AdminAreaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <AdminNav />
      </Suspense>
      <main className="mx-auto w-full max-w-3xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 md:pb-16 md:pt-24">{children}</main>
    </>
  );
}
