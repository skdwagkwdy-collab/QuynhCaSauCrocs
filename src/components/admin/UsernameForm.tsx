"use client";

import { useActionState } from "react";
import { changeUsername } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

export function UsernameForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(changeUsername, {});
  return (
    <form action={action} className={`${cardClass} mt-6 grid gap-4`}>
      <h2 className="text-lg font-semibold">Đổi tên đăng nhập</h2>
      <p className="text-muted">Tránh tên dễ đoán như admin hoặc tên shop.</p>
      <div>
        <label htmlFor="new-username" className={labelClass}>Tên đăng nhập mới</label>
        <input id="new-username" name="username" required minLength={3} maxLength={40} defaultValue={username} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={inputClass} />
      </div>
      <div>
        <label htmlFor="username-current" className={labelClass}>Mật khẩu hiện tại</label>
        <input id="username-current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
      </div>
      <Notice error={state.error} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang lưu…" : "Đổi tên đăng nhập"}</button>
    </form>
  );
}
