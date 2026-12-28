import { useNavigate, useRoute } from "./router";

export const useSearchParams = () => new URLSearchParams(useRoute().split("?")[1]);

export const usePathname = () => useRoute().split("?")[0];

export function useRouter() {
  const navigate = useNavigate();
  return {
    back: () => history.back(),
    push: (href: string, o?: { scroll?: boolean }) => navigate(href, o),
    replace: (href: string, o?: { scroll?: boolean }) => navigate(href, { ...o, replace: true }),
  };
}

export class NotFoundError extends Error {}
export const notFound = (): never => {
  throw new NotFoundError();
};
