"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "./Icons";

/** Ô tìm kiếm, giữ lại từ khóa khách vừa tìm. */
export function SearchBox() {
  const query = useSearchParams().get("q") ?? "";
  return <SearchForm key={query} defaultValue={query} />;
}

export function SearchForm({ defaultValue }: { defaultValue: string }) {
  return (
    <Form action="/san-pham" role="search" className="relative">
      <input
        type="search"
        id="o-tim"
        enterKeyHint="search"
        name="q"
        aria-label="Tìm theo tên sản phẩm"
        placeholder="Tìm mẫu"
        defaultValue={defaultValue}
        maxLength={100}
        // Chữ 16px để iPhone không tự phóng to khi chạm vào
        className="h-11 w-full rounded-full bg-ink/8 pl-4.5 pr-11 text-base placeholder:text-muted"
      />
      <button type="submit" aria-label="Tìm" className="absolute right-0 top-0 grid size-11 place-items-center rounded-full text-muted hover:text-moss">
        <SearchIcon />
      </button>
    </Form>
  );
}
