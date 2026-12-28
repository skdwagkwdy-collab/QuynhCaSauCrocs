import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/admin/Loading";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminProduct, listCategories } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

type Props = PageProps<"/admin/san-pham/[id]">;

export default function EditProductPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: Pick<Props, "params">) {
  const [product, categories] = await Promise.all([getAdminProduct((await params).id), listCategories()]);
  if (!product) {
    return (
      <div className="rounded-2xl bg-paper px-6 py-12 text-center">
        <p className="text-lg font-semibold">Không tìm thấy sản phẩm này</p>
        <Link href="/admin" className="btn mt-4 bg-moss text-white hover:bg-moss-dark">Về danh sách</Link>
      </div>
    );
  }
  // key: lưu xong thì biểu mẫu nạp lại đúng nội dung mới trong cơ sở dữ liệu
  return <ProductForm key={product.id + product.updatedAt} product={product} categories={categories} />;
}
