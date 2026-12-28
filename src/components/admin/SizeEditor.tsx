"use client";

import { useId } from "react";
import { LIMITS } from "@/lib/admin/types";
import { compareSizes } from "@/lib/format";
import { inputClass, quietButton } from "./styles";

/** "38-42" -> 38, 39, 40, 41, 42; "S, M, L" -> S, M, L; "105 cm" giữ nguyên. */
export function parseSizes(raw: string): string[] {
  return raw.split(/[,;\n]/).flatMap((part) => {
    const label = part.trim().slice(0, LIMITS.size);
    const range = label.match(/^(\d{1,3})\s*[-–]\s*(\d{1,3})$/);
    if (!range) return label ? [label] : [];
    const [from, to] = [Number(range[1]), Number(range[2])];
    return to >= from && to - from < LIMITS.sizes ? Array.from({ length: to - from + 1 }, (_, i) => String(from + i)) : [label];
  });
}

/** Size số thì xếp từ nhỏ đến lớn. Size chữ (S, M, L) giữ thứ tự đã nhập. */
const arrange = (sizes: string[]) => (sizes.every((s) => /^\d/.test(s)) ? [...sizes].sort(compareSizes) : sizes);

export const addSizes = (sizes: string[], draft: string) =>
  arrange([...new Set([...sizes, ...parseSizes(draft)])]).slice(0, LIMITS.sizes);

type Props = {
  sizes: string[];
  /** Chữ đang gõ dở. Biểu mẫu giữ giá trị này để bấm Lưu luôn thì size vừa gõ không bị mất. */
  draft: string;
  onChange: (sizes: string[], draft: string) => void;
};

export function SizeEditor({ sizes, draft, onChange }: Props) {
  const helpId = useId();
  const add = () => onChange(addSizes(sizes, draft), "");

  return (
    <>
      <p id={helpId} className="mt-1 text-sm text-muted">Nhập một size, nhiều size (S, M, L) hoặc cả dãy (38-42). Để trống nếu sản phẩm không chia size.</p>
      <div className="mt-3 flex gap-3">
        <input
          aria-label="Size mới"
          aria-describedby={helpId}
          placeholder="38-42"
          value={draft}
          onChange={(e) => onChange(sizes, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault(); // Enter ở đây là thêm size, không phải lưu sản phẩm
              add();
            }
          }}
          className={inputClass}
        />
        <button type="button" disabled={!draft.trim()} onClick={add} className={`${quietButton} shrink-0`}>Thêm size</button>
      </div>
      {sizes.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <li key={s}>
              <button type="button" aria-label={`Xóa size ${s}`} onClick={() => onChange(sizes.filter((x) => x !== s), draft)} className="flex min-h-11 items-center gap-2 rounded-full bg-mist px-4 font-medium tabular-nums hover:bg-red-50 hover:text-red-700">
                {s} <span aria-hidden="true" className="text-muted">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
