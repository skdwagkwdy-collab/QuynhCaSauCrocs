import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/admin/Loading";
import { LogoutOthers } from "@/components/admin/LogoutOthers";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { TwoFactor } from "@/components/admin/TwoFactor";
import { UsernameForm } from "@/components/admin/UsernameForm";
import { logout } from "@/lib/admin/actions";
import { getSecurity } from "@/lib/admin/data";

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
  const security = await getSecurity();
  return (
    <>
      <p className="mt-1 text-muted">Đang đăng nhập bằng tên <strong className="text-ink">{security.username}</strong></p>
      <TwoFactor enabled={security.twoFactor} recoveryLeft={security.recoveryLeft} />
      <UsernameForm key={security.username} username={security.username} />
      <PasswordForm username={security.username} />
      <LogoutOthers devices={security.devices} />
      <form action={logout} className="mt-6">
        <button className="btn w-full bg-paper text-red-700 hover:bg-red-50">Đăng xuất</button>
      </form>
    </>
  );
}
