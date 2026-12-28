"use client";

import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/admin/types";
import { Notice } from "./Notice";
import { quietButton } from "./styles";

type Props = {
  title: string;
  detail: string;
  /** Việc cần làm khi bấm Xóa. Trả về error thì hộp thoại giữ nguyên và hiện lỗi. */
  onConfirm: () => Promise<ActionResult>;
  onDone?: () => void;
  buttonClass: string;
  buttonLabel?: string;
};

/** Nút Xóa có hộp thoại hỏi lại, để không xóa nhầm. */
export function ConfirmDelete({ title, detail, onConfirm, onDone, buttonClass, buttonLabel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  return (
    <>
      <button type="button" aria-label={buttonLabel} className={buttonClass} onClick={() => { setError(undefined); dialog.current?.showModal(); }}>
        Xóa
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-paper p-6 text-left font-normal text-ink backdrop:bg-black/40"
      >
        <p className="text-lg font-semibold">{title}</p>
        <p className="mb-4 mt-1 text-muted">{detail}</p>
        <Notice error={error} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" className={quietButton} onClick={() => dialog.current?.close()}>Giữ lại</button>
          <button
            type="button"
            disabled={pending}
            className="btn bg-red-700 text-white hover:bg-red-800 disabled:opacity-60"
            onClick={() =>
              start(async () => {
                const result = await onConfirm().catch(() => ({ error: "Mất kết nối. Hãy thử lại." }));
                if (result.error) return setError(result.error);
                dialog.current?.close();
                onDone?.();
              })
            }
          >
            {pending ? "Đang xóa…" : "Xóa"}
          </button>
        </div>
      </dialog>
    </>
  );
}
