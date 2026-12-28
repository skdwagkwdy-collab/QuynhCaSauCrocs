/** Biểu tượng SVG dùng trong web. Tất cả chỉ để trang trí nên ẩn với trình đọc màn hình. */
type Props = { className?: string };

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const SearchIcon = ({ className = "size-5" }: Props) => (
  <svg {...stroke} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
);

export const FilterIcon = ({ className = "size-5" }: Props) => (
  <svg {...stroke} className={className}><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.5" /><circle cx="8" cy="17" r="2.5" /></svg>
);


export const BackIcon = ({ className = "size-6" }: Props) => (
  <svg {...stroke} strokeWidth={2.2} className={className}><path d="m14.5 5-7 7 7 7" /></svg>
);

export const HomeIcon = ({ className = "size-6" }: Props) => (
  <svg {...stroke} className={className}><path d="M4 10.8 12 4l8 6.800V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1Z" /></svg>
);

export const GridIcon = ({ className = "size-6" }: Props) => (
  <svg {...stroke} className={className}><rect x="4" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" /></svg>
);

export const ChatIcon = ({ className = "size-6" }: Props) => (
  <svg {...stroke} className={className}><path d="M12 4.500c-4.7 0-8.5 3.1-8.5 7 0 2.2 1.2 4.1 3.1 5.400L6 20l3.6-1.800c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.1 8.5-7s-3.8-7-8.5-7Z" /></svg>
);

/** Nút Chia sẻ của iPhone: ô vuông có mũi tên lên */
export const ShareIcon = ({ className = "size-6" }: Props) => (
  <svg {...stroke} className={className}><path d="M12 15V3.5M8.5 7 12 3.500 15.500 7M8 10.500H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8.500a1 1 0 0 0-1-1h-2" /></svg>
);

/** Bong bóng chat có chữ Z, gợi nhớ Zalo */
export const ZaloIcon = ({ className = "size-6 shrink-0" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="currentColor" d="M12 3C6.5 3 2.5 6.6 2.5 11.2c0 2.6 1.3 4.8 3.3 6.3.1.9-.3 2-1.2 2.9-.2.3 0 .6.3.6 1.8-.1 3.3-.8 4.3-1.6.9.2 1.8.3 2.8.3 5.5 0 9.5-3.7 9.5-8.500S17.5 3 12 3Z" />
    <path fill="none" stroke="var(--icon-cut, #fff)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" d="M8.8 8h6.200l-6.2 6.800h6.4" />
  </svg>
);

/** Bong bóng chat có tia chớp, gợi nhớ Messenger */
export const MessengerIcon = ({ className = "size-6 shrink-0" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="currentColor" d="M12 2.500C6.5 2.5 2.3 6.5 2.3 11.800c0 2.8 1.2 5.2 3.1 6.900v3.100l2.9-1.600c1.2.3 2.4.5 3.7.5 5.5 0 9.7-4 9.7-9.200S17.5 2.5 12 2.500Z" />
    <path fill="none" stroke="var(--icon-cut, #fff)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" d="m6.8 13.8 3.5-3.7 3.1 2.5 3.8-3" />
  </svg>
);
