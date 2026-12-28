import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/admin/Loading";
import { ProductForm } from "@/components/admin/ProductForm";
import { listCategories } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  return <ProductForm categories={await listCategories()} />;
}
