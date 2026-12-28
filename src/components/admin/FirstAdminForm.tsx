"use client";

import { useActionState } from "react";
import { createFirstAdmin } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

export function FirstAdminForm() {
  const [state, action, pending] = useActionState(createFirstAdmin, {});
  return (
    <form action={action} className={`${cardClass} mt-6 grid gap-4`}>
      <div>
        <label htmlFor="code" className={labelClass}>Mã cài đặt</label>
        <input id="code" name="code" type="password" required autoComplete="off" aria-describedby="code-help" className={inputClass} />
        <p id="code-help" className="mt-1.5 text-sm text-muted">Mã bạn đã đặt ở ô ADMIN_SETUP_CODE trên Vercel.</p>
      </div>
      <div>
        <label htmlFor="username" className={labelClass}>Tên đăng nhập</label>
        <input id="username" name="username" required minLength={3} maxLength={40} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="username-help" className={inputClass} />
        <p id="username-help" className="mt-1.5 text-sm text-muted">Chữ không dấu, viết liền, ví dụ: quynh</p>
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Mật khẩu (ít nhất 10 ký tự)</label>
        <input id="password" name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>Nhập lại mật khẩu</label>
        <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
      </div>
      <Notice error={state.error} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang tạo…" : "Tạo tài khoản"}</button>
    </form>
  );
}
