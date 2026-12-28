import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { Loading } from "@/components/admin/Loading";
import { listCategories } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Danh mục" };

export default function CategoriesPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Danh mục</h1>
      <p className="mt-1 text-muted">Thứ tự ở đây cũng là thứ tự trên trang bán hàng.</p>
      <Suspense fallback={<Loading />}>
        <Categories />
      </Suspense>
    </>
  );
}

async function Categories() {
  return <CategoryManager categories={await listCategories()} />;
}
