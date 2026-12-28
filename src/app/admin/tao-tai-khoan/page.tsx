import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FirstAdminForm } from "@/components/admin/FirstAdminForm";
import { setupOpen } from "@/lib/admin/setup";

export const metadata: Metadata = { title: "Tạo tài khoản quản trị" };

/** Chỉ mở được khi web chưa có tài khoản Admin nào. Sau đó trang này luôn chuyển về trang đăng nhập. */
export default function FirstAdminPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="text-center text-2xl font-bold tracking-tight">Tạo tài khoản quản trị</h1>
      <Suspense fallback={null}>
        <SetupArea />
      </Suspense>
    </main>
  );
}

async function SetupArea() {
  if (!(await setupOpen())) redirect("/admin/dang-nhap");
  return <FirstAdminForm />;
}
