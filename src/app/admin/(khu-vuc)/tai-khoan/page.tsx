import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/admin/Loading";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { logout } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Tài khoản" };

export default function AccountPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Tài khoản</h1>
      <Suspense fallback={<Loading />}>
        <Account />
      </Suspense>
    </>
  );
}

async function Account() {
  const admin = await requireAdmin();
  return (
    <>
      <p className="mt-1 text-muted">Đang đăng nhập bằng tên <strong className="text-ink">{admin.username}</strong></p>
      <PasswordForm username={admin.username} />
      <form action={logout} className="mt-6">
        <button className="btn w-full bg-paper text-red-700 hover:bg-red-50">Đăng xuất</button>
      </form>
    </>
  );
}
