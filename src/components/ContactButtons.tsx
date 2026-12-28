"use client";

import { useEffect, useState } from "react";
import { buildMessage, messengerHref, zaloHref, type ContactProduct } from "@/lib/contact";
import { site } from "@/config/site";
import { copyText } from "@/lib/copy-text";
import { MessengerIcon, ZaloIcon } from "./Icons";

/** Màn hình rất nhỏ (dưới 360px): bỏ biểu tượng để chữ trên nút không bị cắt */
const bigIcon = "max-[22.5rem]:hidden";

type Props = {
  /** Bỏ trống = nút tư vấn chung */
  product?: ContactProduct;
  size?: string;
  /** "icon": hai nút tròn nhỏ trên thẻ sản phẩm. "full": hai nút lớn có chữ. */
  variant?: "full" | "icon";
};

/** Cặp nút nhắn Zalo và Messenger, kèm lời nhắn soạn sẵn theo sản phẩm và size. */
export function ContactButtons({ product, size, variant = "full" }: Props) {
  const [notice, setNotice] = useState("");

  // Thông báo tự tắt sau 6 giây
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  /** Zalo không cho điền sẵn chữ qua link, nên sao chép lời nhắn để khách chỉ cần dán. */
  async function copyForZalo() {
    // Không sao chép được thì thôi: khung chat Zalo vẫn mở bình thường.
    if (await copyText(buildMessage(window.location.origin, product, size))) {
      setNotice("Đã chép sẵn lời nhắn. Mở Zalo, dán vào khung chat rồi gửi.");
    }
  }

  const about = product ? ` hỏi mua ${product.name}` : "";
  const full = variant === "full";
  // Trên điện thoại hai nút chia đôi bề ngang thẻ cho dễ bấm
  const iconButton = "grid h-11 flex-1 place-items-center rounded-full bg-tile transition-[background-color,scale] active:scale-95 md:size-11 md:flex-none";
  const zaloClass = full
    ? "btn w-full whitespace-nowrap max-sm:px-2 bg-zalo text-white hover:bg-[#004fb8]"
    : `${iconButton} text-zalo hover:bg-[#d3e4fb]`;
  const messengerClass = full
    ? "btn w-full whitespace-nowrap max-sm:px-2 bg-ink text-white hover:bg-black [--icon-cut:var(--color-ink)]"
    : `${iconButton} text-ink hover:bg-line`;

  return (
    <div>
      <div className={full ? "grid grid-cols-2 gap-2" : "flex gap-2"}>
        <ContactLink
          href={zaloHref()}
          className={zaloClass}
          label={full ? undefined : `Nhắn Zalo${about}`}
          onOpen={copyForZalo}
          onMissing={() => setNotice("Chưa cài số Zalo của shop (NEXT_PUBLIC_ZALO_PHONE trong .env.local).")}
        >
          <span className={full ? `${bigIcon} [--icon-cut:var(--color-zalo)]` : ""}><ZaloIcon /></span>
          {full && "Nhắn Zalo"}
        </ContactLink>
        <ContactLink
          href={messengerHref(buildMessage(site.url, product, size))}
          className={messengerClass}
          label={full ? undefined : `Nhắn Messenger${about}`}
          // Dùng đúng địa chỉ trang khách đang xem trong lời nhắn
          onOpen={(link) => {
            link.href = messengerHref(buildMessage(window.location.origin, product, size)) ?? link.href;
          }}
          onMissing={() => setNotice("Chưa cài trang Facebook của shop (NEXT_PUBLIC_MESSENGER_PAGE trong .env.local).")}
        >
          <span className={full ? bigIcon : ""}><MessengerIcon /></span>
          {full && "Messenger"}
        </ContactLink>
      </div>
      <div role="status">
        {notice && (
          // popover: luôn nổi trên cùng, kể cả khi nút nằm trong thanh kính mờ hay bảng trượt
          <p
            popover="manual"
            ref={(el) => el?.showPopover?.()}
            className="fixed inset-x-4 top-auto bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 mx-auto w-auto max-w-md rounded-2xl bg-ink px-5 py-3.5 text-center text-sm text-white shadow-lg"
          >
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}

type ContactLinkProps = {
  href: string | null;
  className: string;
  label?: string;
  onOpen?: (link: HTMLAnchorElement) => void;
  onMissing: () => void;
  children: React.ReactNode;
};

/** Có link thì là thẻ <a>; chưa cài đặt thì là nút báo còn thiếu gì. */
function ContactLink({ href, className, label, onOpen, onMissing, children }: ContactLinkProps) {
  if (!href) {
    return <button type="button" className={className} aria-label={label} title={label} onClick={onMissing}>{children}</button>;
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label} title={label} onClick={(e) => onOpen?.(e.currentTarget)}>
      {children}
    </a>
  );
}
