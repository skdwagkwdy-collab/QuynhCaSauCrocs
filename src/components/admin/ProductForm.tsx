"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { deleteProduct, saveProduct } from "@/lib/admin/actions";
import { LIMITS, type AdminCategory, type AdminProduct } from "@/lib/admin/types";
import { uploadImage } from "@/lib/admin/upload";
import { ConfirmDelete } from "./ConfirmDelete";
import { ImageEditor, type EditorImage } from "./ImageEditor";
import { Notice } from "./Notice";
import { Switch } from "./ProductList";
import { addSizes, SizeEditor } from "./SizeEditor";
import { cardClass, inputClass, labelClass, primaryButton } from "./styles";

const digits = new Intl.NumberFormat("vi-VN");

const initialState = (p?: AdminProduct) => ({
  name: p?.name ?? "",
  categoryId: p?.categoryId ?? "",
  price: p?.price as number | undefined,
  description: p?.description ?? "",
  isActive: p?.isActive ?? true,
  sizes: p?.sizes ?? [],
  sizeDraft: "",
  images: (p?.images ?? []).map((i): EditorImage => ({ key: i.url, src: i.url, alt: i.alt })),
});

/** Biểu mẫu thêm mới và sửa sản phẩm. Ảnh mới chỉ được tải lên khi bấm Lưu. */
export function ProductForm({ product, categories }: { product?: AdminProduct; categories: AdminCategory[] }) {
  const router = useRouter();
  const [saved] = useState(() => initialState(product));
  const [form, setForm] = useState(saved);
  const id = useId(); // Next.js giữ trang cũ ẩn trong DOM, nên id cố định sẽ bị trùng giữa hai biểu mẫu
  const [error, setError] = useState<string>();
  const [progress, setProgress] = useState("");
  const [pending, start] = useTransition();
  const set = (changes: Partial<typeof form>) => setForm((f) => ({ ...f, ...changes }));

  // Rời trang sửa mà chưa lưu thì bỏ thay đổi, để lần sau mở lại không nhầm là đã lưu.
  const editing = Boolean(product);
  useEffect(() => () => { if (editing) setForm(saved); }, [editing, saved]);

  const save = () =>
    start(async () => {
      setError(undefined);
      try {
        const images = [...form.images];
        const waiting = images.filter((i) => i.file).length;
        let done = 0;
        for (const [n, image] of images.entries()) {
          if (!image.file) continue;
          setProgress(`Đang tải ảnh ${++done}/${waiting}…`);
          const url = await uploadImage(image.file);
          images[n] = { ...image, src: url, file: undefined };
          set({ images: [...images] }); // lỗi giữa chừng thì lần sau không phải tải lại ảnh đã xong
          URL.revokeObjectURL(image.src);
        }
        setProgress("Đang lưu…");
        const result = await saveProduct(product?.id ?? null, {
          name: form.name,
          categoryId: form.categoryId,
          price: form.price ?? NaN,
          description: form.description,
          isActive: form.isActive,
          sizes: addSizes(form.sizes, form.sizeDraft),
          images: images.map((i) => ({ url: i.src, alt: i.alt })),
        });
        if (result.error) return setError(result.error);
        if (!product) setForm(initialState()); // để lần sau mở "Thêm mới" là biểu mẫu trống
        router.push("/admin");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Chưa lưu được. Hãy thử lại.");
      } finally {
        setProgress("");
      }
    });

  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div>
        <Link href="/admin" className="inline-flex min-h-11 items-center font-medium text-moss hover:underline">‹ Sản phẩm</Link>
        <h1 className="text-3xl font-bold tracking-tight">{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
      </div>

      <section className={cardClass}>
        <h2 className="mb-3 text-lg font-semibold">Hình ảnh</h2>
        <ImageEditor images={form.images} onChange={(images) => set({ images })} disabled={pending} />
      </section>

      <section className={`${cardClass} grid gap-4`}>
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>Tên sản phẩm</label>
          <input id={`${id}-name`} required maxLength={LIMITS.name} value={form.name} onChange={(e) => set({ name: e.target.value })} className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-price`} className={labelClass}>Giá bán (đồng)</label>
            <input
              id={`${id}-price`}
              required
              inputMode="numeric"
              autoComplete="off"
              placeholder="590.000"
              value={form.price === undefined ? "" : digits.format(form.price)}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "").slice(0, 10);
                set({ price: raw ? Number(raw) : undefined });
              }}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor={`${id}-category`} className={labelClass}>Danh mục</label>
            <select id={`${id}-category`} required value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })} className={inputClass}>
              <option value="">Chọn danh mục</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-description`} className={labelClass}>Mô tả</label>
          <textarea id={`${id}-description`} rows={5} maxLength={LIMITS.description} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-semibold">Size</h2>
        <SizeEditor sizes={form.sizes} draft={form.sizeDraft} onChange={(sizes, sizeDraft) => set({ sizes, sizeDraft })} />
      </section>

      <section className={cardClass}>
        <button type="button" role="switch" aria-checked={form.isActive} onClick={() => set({ isActive: !form.isActive })} className="flex min-h-11 w-full items-center justify-between gap-4 text-left">
          <span>
            <span className="block font-medium">Đang bán</span>
            <span className="text-sm text-muted">Tắt đi thì khách không thấy sản phẩm này.</span>
          </span>
          <Switch on={form.isActive} />
        </button>
      </section>

      <Notice error={error} />
      <button disabled={pending} className={primaryButton}>{pending ? progress || "Đang lưu…" : "Lưu sản phẩm"}</button>
      {product && (
        <ConfirmDelete
          title={`Xóa “${product.name}”?`}
          detail="Ảnh và size cũng bị xóa, không lấy lại được."
          onConfirm={() => deleteProduct(product.id)}
          onDone={() => router.push("/admin")}
          buttonLabel="Xóa sản phẩm này"
          buttonClass="btn text-red-700 hover:bg-red-50"
        />
      )}
    </form>
  );
}
