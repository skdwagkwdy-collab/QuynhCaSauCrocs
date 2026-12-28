import { useNavigate } from "./router";

export default function Link({ href, onClick, ...rest }: React.ComponentProps<"a"> & { href: string }) {
  const navigate = useNavigate();
  return (
    <a
      {...rest}
      href={`#${href}`}
      onClick={(e) => {
        onClick?.(e);
        // Ctrl/Cmd + bấm: để trình duyệt mở thẻ mới như bình thường
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
