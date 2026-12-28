import { useNavigate } from "./router";

export default function Form({ action, ...rest }: Omit<React.ComponentProps<"form">, "action"> & { action: string }) {
  const navigate = useNavigate();
  return (
    <form
      {...rest}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget) as unknown as Iterable<[string, string]>;
        navigate(`${action}?${new URLSearchParams([...data])}`);
        // Ẩn bàn phím điện thoại sau khi tìm
        (document.activeElement as HTMLElement | null)?.blur();
      }}
    />
  );
}
