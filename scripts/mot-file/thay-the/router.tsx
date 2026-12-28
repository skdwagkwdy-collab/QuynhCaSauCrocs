/**
 * Bộ chuyển trang nhỏ thay cho Next.js trong bản một file.
 * Địa chỉ trang nằm sau dấu #, ví dụ index.html#/san-pham?danh-muc=giay
 */
import { createContext, startTransition, useContext, useEffect, useState } from "react";

type Navigate = (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
const RouterContext = createContext<{ route: string; navigate: Navigate }>({ route: "/", navigate: () => {} });

const readHash = () => (location.hash.startsWith("#/") ? location.hash.slice(1) : "/");

export function Router({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState(readHash);

  // Nút Quay lại / Tiến tới của trình duyệt
  useEffect(() => {
    const onChange = () => {
      // "#noi-dung" chỉ là liên kết trong trang, không phải chuyển trang
      if (location.hash && !location.hash.startsWith("#/")) return;
      startTransition(() => setRoute(readHash()));
    };
    addEventListener("popstate", onChange);
    addEventListener("hashchange", onChange);
    return () => {
      removeEventListener("popstate", onChange);
      removeEventListener("hashchange", onChange);
    };
  }, []);

  const navigate: Navigate = (href, { replace, scroll = true } = {}) => {
    try {
      history[replace ? "replaceState" : "pushState"](null, "", `#${href}`);
    } catch {
      // Vài trình xem file cấm đổi địa chỉ: trang vẫn chuyển được, chỉ thiếu nút Quay lại.
    }
    startTransition(() => setRoute(href));
    if (scroll) scrollTo({ top: 0, behavior: "instant" });
  };

  return <RouterContext value={{ route, navigate }}>{children}</RouterContext>;
}

export const useRoute = () => useContext(RouterContext).route;
export const useNavigate = () => useContext(RouterContext).navigate;
