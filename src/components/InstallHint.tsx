"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { askInstall, detectPhone, type Phone } from "@/lib/install";
import { ShareIcon } from "./Icons";
import { Sheet } from "./Sheet";

/**
 * Thẻ mời lưu web ra màn hình chính để xem không có thanh trình duyệt.
 * Chỉ hiện trên máy cảm ứng, và tự ẩn khi web đã mở từ biểu tượng.
 */
export function InstallHint() {
  const [phone, setPhone] = useState<Phone | null>(null);

  async function start() {
    if (!(await askInstall())) setPhone(detectPhone());
  }

  return (
    <div className="wrap mt-8 hidden [@media(pointer:coarse)_and_(display-mode:browser)]:block">
      <div className="flex items-center gap-4 rounded-3xl bg-paper p-4 pl-5">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Xem toàn màn hình</p>
          <p className="text-sm text-muted">Lưu web ra màn hình chính để ẩn thanh trình duyệt.</p>
        </div>
        <button type="button" onClick={start} className="btn shrink-0 bg-moss px-5 text-white hover:bg-moss-dark">
          Lưu web
        </button>
      </div>
      <Sheet open={phone !== null} onClose={() => setPhone(null)} title="Lưu ra màn hình chính">
        {phone && <Steps {...phone} />}
      </Sheet>
    </div>
  );
}

function Steps({ ios, inApp }: Phone) {
  const steps: React.ReactNode[] = ios
    ? [
        <>Bấm nút <b>Chia sẻ</b> <ShareIcon className="inline size-5 align-[-0.2em] text-moss" /> của trình duyệt. Không thấy thì bấm nút ba chấm <b>⋯</b> trước.</>,
        <>Chọn <b>Thêm vào Màn hình chính</b> (có máy ghi là &quot;Thêm vào MH chính&quot;). Chưa thấy thì cuộn xuống hoặc bấm <b>Thêm</b>.</>,
        <>Nếu có mục <b>Mở dưới dạng ứng dụng web</b> thì để bật, rồi bấm <b>Thêm</b>.</>,
      ]
    : [
        <>Bấm nút ba chấm <b>⋮</b> của trình duyệt.</>,
        <>Chọn <b>Thêm vào màn hình chính</b> hoặc <b>Cài đặt ứng dụng</b>, rồi xác nhận.</>,
      ];
  if (inApp) {
    steps.unshift(<>Bấm nút ba chấm ở góc màn hình, chọn mở bằng <b>{ios ? "Safari" : "Chrome"}</b> hoặc trình duyệt ngoài.</>);
  }
  steps.push(<>Từ lần sau, mở web bằng biểu tượng <b>{site.name}</b> trên màn hình chính.</>);

  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-4 rounded-2xl bg-paper p-4">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-moss text-sm font-semibold text-white">{i + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
