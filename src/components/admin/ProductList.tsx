"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteProduct, setProductActive } from "@/lib/admin/actions";
import type { AdminCategory, AdminProductRow } from "@/lib/admin/types";
import { formatPrice, removeAccents } from "@/lib/format";
import { ConfirmDelete } from "./ConfirmDelete";
import { Notice } from "./Notice";
import { inputClass } from "./styles";
import { Thumb } from "./Thumb";

export function ProductList({ products, categories }: { products: AdminProductRow[]; categories: AdminCategory[] }) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string>();
  const words = removeAccents(query).split(/\s+/).filter(Boolean);
  const shown = products.filter(
    (p) => (!categoryId || p.categoryId === categoryId) && words.every((w) => removeAccents(p.name).includes(w)),
  );

  return (
    <>
      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <input type="search" aria-label="Tìm sản phẩm" placeholder="Tìm theo tên" value={query} onChange={(e) => setQuery(e.target.value)} className={inputClass} />
        <select aria-label="Lọc theo danh mục" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <p role="status" className="my-3 text-sm text-muted">{shown.length} sản phẩm</p>
      <Notice error={error} />
      {shown.length > 0 ? (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl bg-paper">
          {shown.map((p) => <Row key={p.id} product={p} onError={setError} />)}
        </ul>
      ) : (
        <p className="rounded-2xl bg-paper px-6 py-12 text-center text-muted">
          {products.length ? "Không có sản phẩm nào khớp." : "Chưa có sản phẩm. Bấm Thêm mới để bắt đầu."}
        </p>
      )}
    </>
  );
}

function Row({ product: p, onError }: { product: AdminProductRow; onError: (e?: string) => void }) {
  const [pending, start] = useTransition();
  const toggle = () =>
    start(async () => {
      const result = await setProductActive(p.id, !p.isActive).catch(() => ({ error: "Mất kết nối. Hãy thử lại." }));
      onError(result.error);
    });

  return (
    <li className="flex flex-wrap items-center gap-x-3 p-3">
      <Link href={`/admin/san-pham/${p.id}`} className="group flex min-w-0 flex-1 basis-64 items-center gap-3">
        <Thumb src={p.cover} className={`size-16 ${p.isActive ? "" : "opacity-50"}`} />
        <span className="min-w-0">
          <span className="line-clamp-2 font-semibold leading-snug group-hover:underline">{p.name}</span>
          <span className="block text-sm text-muted">
            <span className="tabular-nums text-ink">{formatPrice(p.price)}</span> · {p.categoryName}
          </span>
        </span>
      </Link>
      <div className="ml-auto flex items-center">
        <button
          type="button"
          role="switch"
          aria-checked={p.isActive}
          aria-label={`Đang bán: ${p.name}`}
          disabled={pending}
          onClick={toggle}
          className="flex min-h-11 items-center gap-2 px-2 text-sm text-muted disabled:opacity-60"
        >
          <span aria-hidden="true">{p.isActive ? "Đang bán" : "Đang ẩn"}</span>
          <Switch on={p.isActive} />
        </button>
        <ConfirmDelete
          title={`Xóa “${p.name}”?`}
          detail="Ảnh và size cũng bị xóa, không lấy lại được. Nếu chỉ tạm hết hàng, hãy tắt Đang bán."
          onConfirm={() => deleteProduct(p.id)}
          buttonLabel={`Xóa ${p.name}`}
          buttonClass="min-h-11 px-3 text-sm font-medium text-red-700 hover:underline"
        />
      </div>
    </li>
  );
}

/** Công tắc kiểu iOS */
export const Switch = ({ on }: { on: boolean }) => (
  <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? "bg-moss" : "bg-field"}`}>
    <span className={`size-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
  </span>
);
