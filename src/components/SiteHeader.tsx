import Link from "next/link";
import { Suspense } from "react";
import { site } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { SearchBox, SearchForm } from "./SearchBox";

export async function SiteHeader() {
  const categories = await getCategories();
  return (
    <header className="glass sticky top-0 z-30 border-b border-ink/8 pt-[env(safe-area-inset-top)]">
      <div className="wrap flex h-15 items-center gap-x-4 md:h-18 md:gap-x-8">
        <Link href="/" className="flex min-h-12 shrink-0 items-center text-xl font-bold tracking-tight text-moss md:text-2xl">
          {site.name}
        </Link>
        {/* Điện thoại dùng thanh điều hướng ở đáy (TabBar) */}
        <nav aria-label="Danh mục" className="-mx-3 flex overflow-x-auto max-md:hidden">
          <NavLink href="/san-pham">Tất cả</NavLink>
          {categories.map((c) => (
            <NavLink key={c.id} href={`/san-pham?danh-muc=${c.slug}`}>{c.name}</NavLink>
          ))}
        </nav>
        <div className="min-w-0 max-md:flex-1 md:ml-auto md:w-72">
          {/* Ô tìm kiếm đọc từ khóa trên địa chỉ trang nên cần Suspense */}
          <Suspense fallback={<SearchForm defaultValue="" />}>
            <SearchBox />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center whitespace-nowrap rounded-md px-3 font-medium hover:text-moss hover:underline hover:underline-offset-8">
      {children}
    </Link>
  );
}
