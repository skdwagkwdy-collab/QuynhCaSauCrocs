import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { site } from "@/config/site";
import { getAdmin } from "@/lib/admin/auth";
import { adminConfigured } from "@/lib/admin/db";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="text-center text-2xl font-bold tracking-tight">Quản trị {site.name}</h1>
      {adminConfigured ? (
        <Suspense fallback={null}>
          <LoginArea />
        </Suspense>
      ) : (
        <SetupSteps />
      )}
    </main>
  );
}

async function LoginArea() {
  if (await getAdmin()) redirect("/admin");
  return <LoginForm />;
}

function SetupSteps() {
  return (
    <div className="mt-6 rounded-2xl bg-paper p-5">
      <p className="font-semibold">Còn thiếu bước nối cơ sở dữ liệu</p>
      <p className="mt-2 text-muted">
        Điền <code>NEXT_PUBLIC_SUPABASE_URL</code> và <code>SUPABASE_SECRET_KEY</code> vào file <code>.env.local</code>, tạo
        tài khoản bằng lệnh <code>npm run tao-admin</code>, rồi chạy lại web. Các bước chi tiết nằm trong README.md.
      </p>
    </div>
  );
}
