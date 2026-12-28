"use client";

import { useRef, useState, useTransition } from "react";
import { deleteCategory, moveCategory, saveCategory } from "@/lib/admin/actions";
import type { ActionResult, AdminCategory } from "@/lib/admin/types";
import { ConfirmDelete } from "./ConfirmDelete";
import { Notice } from "./Notice";
import { inputClass, primaryButton, quietButton } from "./styles";

const small = "min-h-11 min-w-11 px-3 text-sm font-medium disabled:opacity-30";

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const [editing, setEditing] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const addForm = useRef<HTMLFormElement>(null);

  const run = (work: () => Promise<ActionResult>, onOk?: () => void) =>
    start(async () => {
      const result = await work().catch(() => ({ error: "Mất kết nối. Hãy thử lại." }));
      setError(result.error);
      if (!result.error) onOk?.();
    });

  return (
    <>
      <form
        ref={addForm}
        className="my-5 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(new FormData(e.currentTarget).get("name"));
          run(() => saveCategory(null, name), () => addForm.current?.reset());
        }}
      >
        <input name="name" required maxLength={60} aria-label="Tên danh mục mới" placeholder="Tên danh mục mới" className={inputClass} />
        <button disabled={pending} className={`${primaryButton} shrink-0`}>Thêm</button>
      </form>
      <Notice error={error} />
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl bg-paper">
        {categories.map((c, i) =>
          editing === c.id ? (
            <li key={c.id} className="p-3">
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(new FormData(e.currentTarget).get("name"));
                  run(() => saveCategory(c.id, name), () => setEditing(undefined));
                }}
              >
                <input name="name" required maxLength={60} defaultValue={c.name} autoFocus aria-label={`Tên mới của ${c.name}`} className={`${inputClass} flex-1 basis-48`} />
                <button disabled={pending} className={primaryButton}>Lưu</button>
                <button type="button" className={quietButton} onClick={() => setEditing(undefined)}>Bỏ</button>
              </form>
            </li>
          ) : (
            <li key={c.id} className="flex flex-wrap items-center gap-x-2 px-4 py-2">
              <span className="min-w-0 flex-1 basis-32 py-2">
                <span className="block font-semibold">{c.name}</span>
                <span className="text-sm text-muted">{c.productCount} sản phẩm</span>
              </span>
              <span className="-mr-3 ml-auto flex">
                <button type="button" aria-label={`Đưa ${c.name} lên trên`} disabled={pending || i === 0} className={small} onClick={() => run(() => moveCategory(c.id, "up"))}>↑</button>
                <button type="button" aria-label={`Đưa ${c.name} xuống dưới`} disabled={pending || i === categories.length - 1} className={small} onClick={() => run(() => moveCategory(c.id, "down"))}>↓</button>
                <button type="button" aria-label={`Đổi tên ${c.name}`} className={`${small} text-moss hover:underline`} onClick={() => setEditing(c.id)}>Đổi tên</button>
                <ConfirmDelete
                  title={`Xóa danh mục “${c.name}”?`}
                  detail={c.productCount ? `Đang có ${c.productCount} sản phẩm. Cần chuyển hoặc xóa các sản phẩm đó trước.` : "Danh mục sẽ biến mất khỏi trang bán hàng."}
                  onConfirm={() => deleteCategory(c.id)}
                  buttonLabel={`Xóa ${c.name}`}
                  buttonClass={`${small} text-red-700 hover:underline`}
                />
              </span>
            </li>
          ),
        )}
        {categories.length === 0 && <li className="px-6 py-12 text-center text-muted">Chưa có danh mục nào.</li>}
      </ul>
    </>
  );
}
