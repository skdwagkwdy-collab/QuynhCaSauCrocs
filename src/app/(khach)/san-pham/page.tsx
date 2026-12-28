import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterPanel } from "@/components/FilterPanel";
import { ProductGrid } from "@/components/ProductGrid";
import { getCategories, getProducts } from "@/lib/catalog";
import { availableSizes, filterProducts, parseFilters } from "@/lib/filters";

export const metadata: Metadata = { title: "Sản phẩm" };

export default function ProductsPage({ searchParams }: PageProps<"/san-pham">) {
  return (
    <div className="wrap pt-6 md:pt-12">
      <Suspense fallback={<p className="py-20 text-center text-muted">Đang tải sản phẩm…</p>}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProductResults({ searchParams }: Pick<PageProps<"/san-pham">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const results = filterProducts(products, filters);
  const category = categories.find((c) => c.slug === filters.category);

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        {filters.query ? `Kết quả cho “${filters.query}”` : (category?.name ?? "Tất cả sản phẩm")}
      </h1>
      <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-12">
        <FilterPanel
          filters={filters}
          categories={categories}
          sizes={availableSizes(products, filters.category)}
          resultCount={results.length}
        />
        <div>
          <p role="status" className="mb-5 text-muted">{results.length} sản phẩm</p>
          {results.length > 0 ? (
            <ProductGrid products={results} heading="h2" columns={3} />
          ) : (
            <div className="rounded-3xl bg-paper px-6 py-14 text-center">
              <p className="text-lg font-semibold">Chưa có mẫu nào khớp</p>
              <p className="mt-1 text-muted">Thử bỏ bớt size, nới khoảng giá hoặc tìm bằng từ ngắn hơn.</p>
              <Link href="/san-pham" className="btn mt-5 bg-tile hover:bg-line">Xem tất cả sản phẩm</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
