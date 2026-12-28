"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { filtersToHref, type Filters } from "@/lib/filters";
import type { Category } from "@/lib/types";
import { FilterIcon } from "./Icons";
import { Sheet } from "./Sheet";

type Props = {
  filters: Filters;
  categories: Category[];
  sizes: string[];
  resultCount: number;
};

// Các khoảng giá chọn nhanh: [nhãn, từ, đến]
const PRICE_PRESETS: [string, number | null, number | null][] = [
  ["Dưới 300k", null, 299999],
  ["300k–700k", 300000, 700000],
  ["Trên 700k", 700001, null],
];

/**
 * Bộ lọc. Bấm là lọc ngay: mỗi thay đổi được ghi lên địa chỉ trang, máy chủ trả kết quả mới.
 * Màn hình lớn: nằm cột trái. Điện thoại và máy tính bảng: bảng trượt lên từ đáy.
 */
export function FilterPanel({ filters, categories, sizes, resultCount }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  // Hiện lựa chọn mới ngay lập tức, không chờ máy chủ
  const [current, setCurrent] = useOptimistic(filters);

  function apply(change: Partial<Filters>) {
    const next = { ...current, ...change };
    startTransition(() => {
      setCurrent(next);
      router.replace(filtersToHref(next), { scroll: false });
    });
  }

  const activeCount =
    (current.category ? 1 : 0) + current.sizes.length +
    (current.minPrice !== null || current.maxPrice !== null ? 1 : 0) + (current.query ? 1 : 0);

  const clear = () => apply({ category: "", sizes: [], minPrice: null, maxPrice: null, query: "" });

  // Dùng ở hai nơi: cột trái (máy tính) và bảng trượt (điện thoại)
  const fields = (place: "cot" | "bang") => (
    <>
        <fieldset>
          <legend className="font-semibold">Danh mục</legend>
          <div className="mt-2">
            {[{ id: "", slug: "", name: "Tất cả" }, ...categories].map((c) => (
              <label key={c.slug} className="flex min-h-11 cursor-pointer items-center gap-3 lg:min-h-10">
                <input
                  type="radio"
                  name={`${place}-danh-muc`}
                  checked={current.category === c.slug}
                  // Đổi danh mục thì bỏ size đã chọn, vì size giày và size thắt lưng khác nhau
                  onChange={() => apply({ category: c.slug, sizes: [] })}
                  className="size-4.5 accent-moss"
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>

        {sizes.length > 0 && (
          <fieldset>
            <legend className="font-semibold">Size</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((s) => (
                <label key={s} className="chip">
                  <input
                    type="checkbox"
                    checked={current.sizes.includes(s)}
                    onChange={(e) =>
                      apply({ sizes: e.target.checked ? [...current.sizes, s] : current.sizes.filter((x) => x !== s) })
                    }
                    className="sr-only"
                  />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="font-semibold">Khoảng giá</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRICE_PRESETS.map(([label, minPrice, maxPrice]) => {
              const selected = current.minPrice === minPrice && current.maxPrice === maxPrice;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => apply(selected ? { minPrice: null, maxPrice: null } : { minPrice, maxPrice })}
                  className="chip"
                >
                  {label}
                </button>
              );
            })}
          </div>
          <PriceForm
            // key: đổi khoảng giá từ nơi khác thì ô nhập cũng cập nhật theo
            key={`${filters.minPrice}-${filters.maxPrice}`}
            min={filters.minPrice}
            max={filters.maxPrice}
            onApply={(minPrice, maxPrice) => apply({ minPrice, maxPrice })}
          />
        </fieldset>
    </>
  );

  return (
    <>
      {/* Điện thoại, máy tính bảng: một hàng vuốt ngang, danh mục bấm là đổi ngay */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:hidden">
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="chip shrink-0 gap-2 font-semibold">
          <FilterIcon />
          Bộ lọc{activeCount > 0 && ` (${activeCount})`}
        </button>
        {[{ slug: "", name: "Tất cả" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={current.category === c.slug}
            onClick={() => apply({ category: c.slug, sizes: [] })}
            className="chip shrink-0"
          >
            {c.name}
          </button>
        ))}
      </div>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Bộ lọc"
        footer={
          <div className="flex gap-2">
            {activeCount > 0 && (
              <button type="button" onClick={clear} className="btn flex-1 bg-tile px-3 hover:bg-line">Xóa bộ lọc</button>
            )}
            <button type="button" onClick={() => setOpen(false)} className="btn flex-1 whitespace-nowrap bg-moss px-3 text-white hover:bg-moss-dark">
              {pending ? "Đang lọc…" : `Xem ${resultCount} sản phẩm`}
            </button>
          </div>
        }
      >
        <div className="grid gap-7">{fields("bang")}</div>
      </Sheet>

      <aside aria-label="Bộ lọc sản phẩm" className="hidden content-start gap-7 lg:grid">
        {fields("cot")}
        {activeCount > 0 && (
          <button type="button" onClick={clear} className="min-h-11 justify-self-start font-medium text-moss underline underline-offset-4 hover:text-moss-dark">
            Xóa bộ lọc
          </button>
        )}
      </aside>
    </>
  );
}

const onlyDigits = (text: string) => text.replace(/\D/g, "").slice(0, 10);
const withDots = (digits: string) => digits.replace(/\B(?=(\d{3})+$)/g, ".");

/** Hai ô nhập giá tự do, tự thêm dấu chấm hàng nghìn khi gõ. */
function PriceForm({ min, max, onApply }: {
  min: number | null;
  max: number | null;
  onApply: (min: number | null, max: number | null) => void;
}) {
  const [from, setFrom] = useState(min?.toString() ?? "");
  const [to, setTo] = useState(max?.toString() ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let low = from ? Number(from) : null;
    let high = to ? Number(to) : null;
    // Gõ ngược (từ lớn hơn đến) thì tự đổi chỗ
    if (low !== null && high !== null && low > high) [low, high] = [high, low];
    onApply(low, high);
  }

  const fields = [
    { label: "Từ (₫)", value: from, set: setFrom },
    { label: "Đến (₫)", value: to, set: setTo },
  ];
  return (
    <form onSubmit={submit} className="mt-4 grid grid-cols-2 gap-2">
      {fields.map((f) => (
        <label key={f.label} className="text-sm text-muted">
          {f.label}
          <input
            inputMode="numeric"
            autoComplete="off"
            value={withDots(f.value)}
            onChange={(e) => f.set(onlyDigits(e.target.value))}
            className="mt-1 h-12 w-full rounded-[0.875rem] border border-field bg-paper px-3 text-base tabular-nums text-ink"
          />
        </label>
      ))}
      <button type="submit" className="col-span-2 min-h-12 rounded-full border border-line bg-paper font-medium hover:border-ink">
        Áp dụng giá
      </button>
    </form>
  );
}
