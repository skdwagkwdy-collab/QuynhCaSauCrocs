"use client";

import { useActionState } from "react";
import { login } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className={`${cardClass} mt-6 grid gap-4`}>
      <div>
        <label htmlFor="username" className={labelClass}>Tên đăng nhập</label>
        <input id="username" name="username" required autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Mật khẩu</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </div>
      <Notice error={state.error} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang đăng nhập…" : "Đăng nhập"}</button>
    </form>
  );
}
