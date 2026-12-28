import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/Gallery";
import { ProductGrid } from "@/components/ProductGrid";
import { SizeAndContact } from "@/components/SizeAndContact";
import { getProduct, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

type Props = PageProps<"/san-pham/[slug]">;

/** Tạo sẵn trang cho các sản phẩm đang có. Sản phẩm thêm sau được tạo khi có người mở. */
export async function generateStaticParams() {
  const products = await getProducts();
  // Next.js cần ít nhất một giá trị; cửa hàng chưa có sản phẩm thì dùng tên tạm (sẽ ra trang 404).
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "chua-co-san-pham" }];
}

/** Tiêu đề và ảnh xem trước khi khách gửi link qua Zalo, Messenger. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  const description = `${formatPrice(product.price)}. ${product.description.split("\n")[0]}`;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: product.images.slice(0, 1).map((i) => i.url) },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="wrap pt-4 md:pt-8">
      <Suspense fallback={<p className="py-20 text-center text-muted">Đang tải sản phẩm…</p>}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetail({ params }: Pick<Props, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const related = (await getProducts())
    .filter((p) => p.category.id === product.category.id && p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-x-2 text-sm text-muted max-md:hidden">
        <Link href="/san-pham" className="inline-flex min-h-11 items-center hover:text-ink hover:underline">Sản phẩm</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/san-pham?danh-muc=${product.category.slug}`} className="inline-flex min-h-11 items-center hover:text-ink hover:underline">
          {product.category.name}
        </Link>
      </nav>

      <div className="mt-2 grid gap-6 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Gallery key={product.id} images={product.images} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight lg:text-4xl lg:leading-tight">{product.name}</h1>
          <p className="mt-3 text-2xl font-semibold tabular-nums">{formatPrice(product.price)}</p>
          <SizeAndContact
            key={product.id}
            product={{ slug: product.slug, name: product.name, price: product.price }}
            sizes={product.sizes}
          />
          {product.description && (
            <section className="mt-8 rounded-3xl bg-paper p-5 md:p-6">
              <h2 className="text-lg font-semibold">Mô tả</h2>
              {/* whitespace-pre-line: giữ nguyên chỗ xuống dòng khi viết mô tả */}
              <p className="mt-2 max-w-prose whitespace-pre-line text-muted">{product.description}</p>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 md:mt-24" aria-labelledby="cung-loai">
          <h2 id="cung-loai" className="mb-6 text-2xl font-bold tracking-tight">Mẫu khác cùng danh mục</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
