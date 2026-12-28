"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ContactButtons } from "./ContactButtons";
import { ChatIcon, GridIcon, HomeIcon, SearchIcon } from "./Icons";
import { Sheet } from "./Sheet";

const item =
  "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-[background-color,scale] active:scale-95 aria-[current=page]:bg-moss/12 aria-[current=page]:text-moss";

/** Thanh điều hướng nổi ở đáy màn hình điện thoại, thao tác được bằng một tay. */
export function TabBar() {
  const pathname = usePathname();
  const [contactOpen, setContactOpen] = useState(false);

  // Trang chi tiết đã có thanh nhắn shop ở cùng vị trí
  if (pathname.startsWith("/san-pham/")) return null;

  return (
    <>
      <nav aria-label="Điều hướng nhanh" className="glass floating-bar flex md:hidden">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={item}>
          <HomeIcon />
          Trang chủ
        </Link>
        <Link href="/san-pham" aria-current={pathname === "/san-pham" ? "page" : undefined} className={item}>
          <GridIcon />
          Sản phẩm
        </Link>
        {/* Đưa con trỏ vào ô tìm ở đầu trang và mở bàn phím */}
        <button type="button" onClick={() => document.getElementById("o-tim")?.focus()} className={item}>
          <SearchIcon className="size-6" />
          Tìm
        </button>
        <button type="button" aria-haspopup="dialog" onClick={() => setContactOpen(true)} className={item}>
          <ChatIcon />
          Nhắn shop
        </button>
      </nav>
      <Sheet open={contactOpen} onClose={() => setContactOpen(false)} title="Nhắn shop">
        <p className="mb-4 text-muted">Hỏi size, chất liệu hoặc chốt đơn. Bạn chọn ứng dụng quen dùng.</p>
        <ContactButtons />
      </Sheet>
    </>
  );
}
