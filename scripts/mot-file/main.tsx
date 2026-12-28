/**
 * Điểm bắt đầu của bản một file index.html.
 * Dùng lại đúng các trang và thành phần trong src/, nên sửa giao diện ở src/ là đủ.
 */
import { cloneElement, isValidElement, Suspense, use, useEffect, type ReactElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import ShopLayout from "@/app/(khach)/layout";
import HomePage from "@/app/(khach)/page";
import NotFound from "@/app/not-found";
import ProductsPage from "@/app/(khach)/san-pham/page";
import ProductPage from "@/app/(khach)/san-pham/[slug]/page";
import { site } from "@/config/site";
import { sampleProducts } from "@/data/sample-data";
import { NotFoundError } from "./thay-the/next-navigation";
import { Router, useRoute } from "./thay-the/router";

/**
 * Trong Next.js, các thành phần "async" chạy trên máy chủ. Ở đây không có máy chủ,
 * nên hàm này chạy chúng trước rồi thay bằng kết quả.
 */
async function resolve(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolve));
  if (!isValidElement(node)) return node;
  const element = node as ReactElement<{ children?: ReactNode }>;
  if (typeof element.type === "function" && element.type.constructor.name === "AsyncFunction") {
    const component = element.type as (props: unknown) => Promise<ReactNode>;
    return resolve(await component(element.props));
  }
  const { children } = element.props;
  if (children === undefined || typeof children === "function") return element;
  const resolved = await resolve(children);
  return Array.isArray(resolved) ? cloneElement(element, {}, ...resolved) : cloneElement(element, {}, resolved);
}

// Gọi trang như hàm thường (không viết <Trang />) để resolve() nhìn thấy các phần async bên trong.
async function pageFor(route: string): Promise<ReactNode> {
  const [path, query] = route.split("?");
  const product = path.match(/^\/san-pham\/([^/]+)$/);
  if (path === "/") return <HomePage />;
  if (path === "/san-pham") {
    const params: Record<string, string | string[]> = {};
    const search = new URLSearchParams(query);
    for (const key of new Set(search.keys())) {
      const all = search.getAll(key);
      params[key] = all.length > 1 ? all : all[0];
    }
    return ProductsPage({ params: Promise.resolve({}), searchParams: Promise.resolve(params) });
  }
  if (product) {
    return ProductPage({ params: Promise.resolve({ slug: decodeURIComponent(product[1]) }), searchParams: Promise.resolve({}) });
  }
  return <NotFound />;
}

// Nhớ kết quả theo địa chỉ để React không dựng lại trang đã có
const pages = new Map<string, Promise<ReactNode>>();
function loadPage(route: string) {
  let page = pages.get(route);
  if (!page) {
    page = pageFor(route).then(resolve).catch((error) => {
      if (error instanceof NotFoundError || error instanceof URIError) return <NotFound />;
      throw error;
    });
    pages.set(route, page);
  }
  return page;
}

function titleFor(route: string): string {
  const path = route.split("?")[0];
  const product = sampleProducts.find((p) => path === `/san-pham/${p.slug}`);
  if (product) return `${product.name} | ${site.name}`;
  return path === "/san-pham" ? `Sản phẩm | ${site.name}` : `${site.name} | Giày, dép và phụ kiện`;
}

function Page() {
  const route = useRoute();
  useEffect(() => {
    document.title = titleFor(route);
  }, [route]);
  return use(loadPage(route));
}

async function start() {
  const shop = await resolve(ShopLayout({ children: <Suspense><Page /></Suspense> }));
  createRoot(document.getElementById("web")!).render(<Router>{shop}</Router>);
}
start();
