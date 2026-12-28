import Link from "next/link";
import { InstallHint } from "@/components/InstallHint";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductPhoto } from "@/components/ProductPhoto";
import { getCategories, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export default async function HomePage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const newest = products[0];

  return (
    <>
      {/* Nền trang cùng màu nền ảnh mẫu nên sản phẩm hòa vào trang */}
      <section>
        <div className="wrap grid items-center md:grid-cols-2">
          <div className="pt-8 md:py-20">
            <h1 className="text-4xl font-bold leading-[1.2] tracking-tight lg:text-6xl lg:leading-[1.15]">
              Chọn mẫu ưng ý, nhắn shop chốt size.
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted">
              Xem giày, dép và phụ kiện, rồi hỏi shop ngay trên Zalo hoặc Messenger. Không cần tạo tài khoản.
            </p>
            <Link href="/san-pham" className="btn mt-8 bg-moss text-white hover:bg-moss-dark">
              Xem tất cả sản phẩm
            </Link>
          </div>
          {newest && (
            <Link href={`/san-pham/${newest.slug}`} className="group relative block">
              <ProductPhoto image={newest.images[0]} sizes="(min-width: 768px) 50vw, 100vw" eager />
              <p className="absolute inset-x-0 bottom-[8%] text-center">
                <span className="font-medium group-hover:underline group-hover:underline-offset-4">{newest.name}</span>
                <span className="ml-3 font-semibold tabular-nums">{formatPrice(newest.price)}</span>
              </p>
            </Link>
          )}
        </div>
      </section>

      <InstallHint />

      <section className="wrap mt-14 md:mt-20" aria-labelledby="danh-muc">
        <h2 id="danh-muc" className="text-2xl font-bold tracking-tight md:text-3xl">Danh mục</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3 md:gap-6">
          {categories.map((c) => {
            const items = products.filter((p) => p.category.id === c.id);
            // Ảnh đại diện danh mục: ảnh đầu của sản phẩm mới nhất có ảnh
            const cover = items.find((p) => p.images.length > 0)?.images[0];
            return (
              <li key={c.id}>
                <Link href={`/san-pham?danh-muc=${c.slug}`} className="group flex items-center gap-4 overflow-hidden rounded-3xl bg-paper p-2 pr-5 transition-[scale] active:scale-[0.98] sm:block sm:p-3">
                  <ProductPhoto image={cover && { ...cover, alt: "" }} sizes="(min-width: 640px) 33vw, 112px" className="w-24 shrink-0 rounded-2xl sm:aspect-[4/3] sm:w-full" />
                  <span className="flex flex-1 items-baseline justify-between gap-2 sm:px-2 sm:pb-1 sm:pt-4">
                    <span className="text-lg font-semibold group-hover:underline group-hover:underline-offset-4">{c.name}</span>
                    <span className="text-sm text-muted">{items.length} mẫu</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="wrap mt-14 md:mt-20" aria-labelledby="moi-ve">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="moi-ve" className="text-2xl font-bold tracking-tight md:text-3xl">Mới về</h2>
          <Link href="/san-pham" className="inline-flex min-h-11 items-center font-medium text-moss underline underline-offset-4 hover:text-moss-dark">
            Xem tất cả
          </Link>
        </div>
        <div className="mt-4">
          <ProductGrid products={products.slice(0, 8)} />
        </div>
      </section>

      <section className="wrap mt-14 md:mt-20" aria-labelledby="cach-mua">
        <h2 id="cach-mua" className="text-2xl font-bold tracking-tight md:text-3xl">Cách mua hàng</h2>
        <ol className="mt-6 divide-y divide-line rounded-3xl bg-paper px-5 md:grid md:grid-cols-3 md:divide-x md:divide-y-0 md:px-0 md:py-6">
          {steps.map((s, i) => (
            <li key={s.title} className="py-4 md:px-6 md:py-0">
              <h3 className="text-lg font-semibold">{i + 1}. {s.title}</h3>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

const steps = [
  { title: "Chọn mẫu và size", text: "Lọc theo danh mục, size và khoảng giá để tìm nhanh mẫu hợp với bạn." },
  { title: "Nhắn shop", text: "Bấm nút Zalo hoặc Messenger. Tên mẫu, size và giá đã được soạn sẵn trong lời nhắn." },
  { title: "Chốt đơn", text: "Shop xác nhận còn hàng, tư vấn size và hẹn giao ngay trong khung chat." },
];
