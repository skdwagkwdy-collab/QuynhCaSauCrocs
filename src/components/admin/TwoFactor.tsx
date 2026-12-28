"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { confirmTwoFactor, disableTwoFactor, startTwoFactor } from "@/lib/admin/actions";
import type { ActionResult } from "@/lib/admin/types";
import type { Enrollment } from "@/lib/admin/totp";
import { Notice } from "./Notice";
import { cardClass, inputClass, labelClass, primaryButton, quietButton } from "./styles";

const LOST = { error: "Mất kết nối. Hãy thử lại." };

/** Bật, tắt xác thực 2 lớp. Các bước bật: nhập mật khẩu, quét mã, nhập mã 6 số, cất mã dự phòng. */
export function TwoFactor({ enabled, recoveryLeft }: { enabled: boolean; recoveryLeft: number }) {
  const [codes, setCodes] = useState<string[]>();
  return (
    <section className={`${cardClass} mt-6 grid gap-4`}>
      <h2 className="text-lg font-semibold">Xác thực 2 lớp</h2>
      {codes ? <RecoveryCodes codes={codes} onDone={() => setCodes(undefined)} /> : enabled ? <TurnOff recoveryLeft={recoveryLeft} /> : <TurnOn onEnabled={setCodes} />}
    </section>
  );
}

function TurnOn({ onEnabled }: { onEnabled: (codes: string[]) => void }) {
  const [enrollment, setEnrollment] = useState<Enrollment>();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const run = (work: () => Promise<ActionResult>) =>
    start(async () => setError((await work().catch(() => LOST)).error));

  if (!enrollment) {
    return (
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const password = String(new FormData(e.currentTarget).get("current"));
          run(async () => {
            const result = await startTwoFactor(password);
            setEnrollment(result.enrollment);
            return result;
          });
        }}
      >
        <p className="text-muted">Khi bật, đăng nhập cần thêm mã 6 số trên điện thoại. Người lạ biết mật khẩu cũng không vào được.</p>
        <div>
          <label htmlFor="totp-current" className={labelClass}>Mật khẩu hiện tại</label>
          <input id="totp-current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
        <Notice error={error} />
        <button disabled={pending} className={primaryButton}>{pending ? "Đang tạo mã…" : "Bật xác thực 2 lớp"}</button>
      </form>
    );
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const code = String(new FormData(e.currentTarget).get("code"));
        run(async () => {
          const result = await confirmTwoFactor(code);
          if (result.recoveryCodes) onEnabled(result.recoveryCodes);
          return result;
        });
      }}
    >
      <p>Mở ứng dụng Google Authenticator, chọn thêm tài khoản rồi quét mã này:</p>
      <svg viewBox={`-2 -2 ${enrollment.qrSize + 4} ${enrollment.qrSize + 4}`} role="img" aria-label="Mã QR để thêm tài khoản" shapeRendering="crispEdges" className="mx-auto size-56 rounded-xl bg-white">
        <path d={enrollment.qrPath} fill="#000" />
      </svg>
      <div className="text-sm text-muted">
        <p>Đang mở web trên chính điện thoại đó thì <a href={enrollment.uri} className="font-medium text-moss underline">bấm vào đây</a>, hoặc nhập tay khóa này vào ứng dụng:</p>
        <p className="mt-2 break-all rounded-xl bg-mist px-3 py-2 font-mono text-base text-ink select-all">{enrollment.secret.match(/.{4}/g)!.join(" ")}</p>
      </div>
      <div>
        <label htmlFor="totp-code" className={labelClass}>Mã 6 số đang hiện trong ứng dụng</label>
        <input id="totp-code" name="code" required inputMode="numeric" maxLength={7} autoComplete="one-time-code" className={inputClass} />
      </div>
      <Notice error={error} />
      <button disabled={pending} className={primaryButton}>{pending ? "Đang kiểm tra…" : "Xác nhận"}</button>
    </form>
  );
}

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const router = useRouter();
  return (
    <>
      <Notice success="Đã bật. Các thiết bị khác đã bị đăng xuất." />
      <p>Cất 8 mã dự phòng này ở nơi an toàn, ngoài điện thoại. Mất điện thoại thì dùng một mã để đăng nhập. <strong>Các mã chỉ hiện một lần.</strong></p>
      <ul className="grid gap-1 rounded-xl bg-mist px-4 py-3 text-center font-mono select-all">
        {codes.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <button type="button" className={quietButton} onClick={() => { onDone(); router.refresh(); }}>Tôi đã cất mã</button>
    </>
  );
}

function TurnOff({ recoveryLeft }: { recoveryLeft: number }) {
  const [state, action, pending] = useActionState(disableTwoFactor, {});
  return (
    <>
      <p><strong className="text-moss-dark">Đang bật.</strong> Còn {recoveryLeft} mã dự phòng.</p>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-medium">Tắt hoặc chuyển sang điện thoại khác</summary>
        <form action={action} className="mt-2 grid gap-4">
          <p className="text-muted">Muốn đổi điện thoại hoặc lấy bộ mã dự phòng mới thì tắt rồi bật lại.</p>
          <div>
            <label htmlFor="off-current" className={labelClass}>Mật khẩu hiện tại</label>
            <input id="off-current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
          </div>
          <div>
            <label htmlFor="off-code" className={labelClass}>Mã 6 số hoặc mã dự phòng</label>
            <input id="off-code" name="code" required maxLength={40} autoComplete="one-time-code" className={inputClass} />
          </div>
          <Notice error={state.error} />
          <button disabled={pending} className={quietButton}>{pending ? "Đang tắt…" : "Tắt xác thực 2 lớp"}</button>
        </form>
      </details>
    </>
  );
}
