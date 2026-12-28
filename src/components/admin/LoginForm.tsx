"use client";

import { useActionState, useState } from "react";
import { login } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

/** Đăng nhập. Tài khoản bật xác thực 2 lớp thì hiện thêm ô nhập mã sau khi mật khẩu đúng. */
export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  // Giữ lại chữ đã gõ khi sang bước nhập mã
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form action={action} className={`${cardClass} mt-6 grid gap-4`}>
      <div hidden={state.needCode}>
        <label htmlFor="username" className={labelClass}>Tên đăng nhập</label>
        <input id="username" name="username" required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={inputClass} />
      </div>
      <div hidden={state.needCode}>
        <label htmlFor="password" className={labelClass}>Mật khẩu</label>
        <input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={inputClass} />
      </div>
      {state.needCode && (
        <div>
          <label htmlFor="code" className={labelClass}>Mã xác thực 2 lớp</label>
          <input id="code" name="code" required autoFocus maxLength={40} autoComplete="one-time-code" autoCapitalize="none" aria-describedby="code-help" className={inputClass} />
          <p id="code-help" className="mt-1.5 text-sm text-muted">Mã 6 số trong ứng dụng xác thực. Mất điện thoại thì nhập một mã dự phòng.</p>
        </div>
      )}
      <Notice error={state.error} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang đăng nhập…" : "Đăng nhập"}</button>
    </form>
  );
}
