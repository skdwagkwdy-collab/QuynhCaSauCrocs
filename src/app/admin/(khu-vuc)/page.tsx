import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/admin/Loading";
import { ProductList } from "@/components/admin/ProductList";
import { listCategories, listProducts } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Sản phẩm" };

export default function AdminProductsPage() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Sản phẩm</h1>
        <Link href="/admin/san-pham/moi" className="btn bg-moss text-white hover:bg-moss-dark">Thêm mới</Link>
      </div>
      <Suspense fallback={<Loading />}>
        <Products />
      </Suspense>
    </>
  );
}

async function Products() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  return <ProductList products={products} categories={categories} />;
}
