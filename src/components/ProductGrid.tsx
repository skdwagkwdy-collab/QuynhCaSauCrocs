import Link from "next/link";
import { formatPrice, summarizeSizes } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ContactButtons } from "./ContactButtons";
import { ProductPhoto } from "./ProductPhoto";

type Props = {
  products: Product[];
  /** Cấp tiêu đề của tên sản phẩm, để mục lục trang đúng thứ tự */
  heading?: "h2" | "h3";
  /** Số cột trên màn hình lớn */
  columns?: 3 | 4;
};

export function ProductGrid({ products, heading = "h3", columns = 4 }: Props) {
  return (
    <ul className={`grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ${columns === 4 ? "lg:grid-cols-4" : ""}`}>
      {products.map((p) => (
        <li key={p.id}><ProductCard product={p} heading={heading} /></li>
      ))}
    </ul>
  );
}

function ProductCard({ product: p, heading: Heading }: { product: Product; heading: "h2" | "h3" }) {
  return (
    <article className="flex h-full flex-col rounded-3xl bg-paper p-2 md:p-3">
      <Link href={`/san-pham/${p.slug}`} className="group rounded-2xl transition-[scale] active:scale-[0.98]">
        <ProductPhoto image={p.images[0]} sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw" className="rounded-2xl" />
        <Heading className="mt-3 px-1.5 font-medium leading-snug group-hover:text-moss group-hover:underline group-hover:underline-offset-4">
          {p.name}
        </Heading>
        <p className="mt-0.5 px-1.5 text-sm text-muted">{summarizeSizes(p.sizes)}</p>
      </Link>
      {/* mt-auto: giá và nút luôn thẳng hàng dù tên dài ngắn khác nhau */}
      <div className="mt-auto flex flex-col gap-2 pt-2 md:flex-row md:items-center md:justify-between md:pl-1.5">
        <p className="text-lg font-semibold tabular-nums max-md:px-1.5">{formatPrice(p.price)}</p>
        <ContactButtons variant="icon" product={{ slug: p.slug, name: p.name, price: p.price }} />
      </div>
    </article>
  );
}
