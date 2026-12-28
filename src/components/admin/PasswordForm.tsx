"use client";

import { useActionState } from "react";
import { changePassword } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

export function PasswordForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className={`${cardClass} mt-6 grid gap-4`}>
      <h2 className="text-lg font-semibold">Đổi mật khẩu</h2>
      {/* Ô ẩn giúp trình quản lý mật khẩu biết đang đổi cho tài khoản nào */}
      <input type="text" name="username" autoComplete="username" defaultValue={username} readOnly hidden />
      <div>
        <label htmlFor="current" className={labelClass}>Mật khẩu hiện tại</label>
        <input id="current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="next" className={labelClass}>Mật khẩu mới (ít nhất 10 ký tự)</label>
        <input id="next" name="next" type="password" required minLength={10} maxLength={128} autoComplete="new-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>Nhập lại mật khẩu mới</label>
        <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
      </div>
      <Notice error={state.error} success={state.ok && "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất."} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang lưu…" : "Đổi mật khẩu"}</button>
    </form>
  );
}
