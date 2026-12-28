"use client";

import { useState, useTransition } from "react";
import { logoutOthers } from "@/lib/admin/actions";
import { Notice } from "./Notice";
import { cardClass, quietButton } from "./styles";

export function LogoutOthers({ devices }: { devices: number }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <section className={`${cardClass} mt-6 grid gap-4`}>
      <h2 className="text-lg font-semibold">Thiết bị đang đăng nhập</h2>
      <p className="text-muted">{devices > 1 ? `Có ${devices} lượt đăng nhập còn hiệu lực, tính cả máy này.` : "Chỉ có máy này."}</p>
      <Notice error={error} />
      {devices > 1 && (
        <button
          type="button"
          disabled={pending}
          className={quietButton}
          onClick={() => start(async () => setError((await logoutOthers().catch(() => ({ error: "Mất kết nối. Hãy thử lại." }))).error))}
        >
          {pending ? "Đang đăng xuất…" : "Đăng xuất các thiết bị khác"}
        </button>
      )}
    </section>
  );
}
