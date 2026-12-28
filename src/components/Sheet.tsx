"use client";

import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Hàng nút cố định ở đáy bảng, gần ngón cái */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * Bảng trượt lên từ đáy màn hình. Dùng thẻ <dialog> nên trình duyệt tự lo phím Esc,
 * giữ con trỏ bàn phím trong bảng và trả lại chỗ cũ khi đóng.
 */
export function Sheet({ open, onClose, title, footer, children }: Props) {
  if (!open) return null;
  return <OpenSheet onClose={onClose} title={title} footer={footer}>{children}</OpenSheet>;
}

function OpenSheet({ onClose, title, footer, children }: Omit<Props, "open">) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Chạm vào vùng tối bên ngoài để đóng
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" onClick={onClose} className="-mr-2 min-h-11 px-2 text-lg font-semibold text-moss">Xong</button>
      </div>
      <div className={`overflow-y-auto overscroll-contain px-5 pt-2 ${footer ? "pb-6" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]"}`}>{children}</div>
      {footer && (
        <div className="border-t border-line bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>
      )}
    </dialog>
  );
}
