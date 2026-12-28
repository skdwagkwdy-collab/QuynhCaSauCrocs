/** Tạo supabase/seed.sql từ src/data/sample-data.ts. Chạy: npm run tao-seed (cần Node 22.18 trở lên). */
import { writeFileSync } from "node:fs";
import { sampleCategories, sampleProducts } from "../src/data/sample-data.ts";

const q = (text) => `'${text.replaceAll("'", "''")}'`;
const productId = (slug) => `(select id from public.products where slug = ${q(slug)})`;

const lines = [
  "-- DỮ LIỆU MẪU, tạo tự động từ src/data/sample-data.ts (npm run tao-seed). Không sửa tay.",
  "-- Chạy MỘT LẦN, sau migrations/0001_catalog.sql. Tên, giá, size đều là phỏng đoán.",
  "begin;",
  "",
  "insert into public.categories (slug, name, sort_order) values",
  sampleCategories.map((c, i) => `  (${q(c.slug)}, ${q(c.name)}, ${i})`).join(",\n") + ";",
];
sampleProducts.forEach((p, i) => {
  lines.push(
    "",
    "insert into public.products (category_id, slug, name, description, price, created_at) values",
    `  ((select id from public.categories where slug = ${q(p.category.slug)}), ${q(p.slug)}, ${q(p.name)}, ${q(p.description)}, ${p.price}, now() - interval '${i} minutes');`,
    "insert into public.product_images (product_id, url, alt, sort_order) values",
    p.images.map((img, n) => `  (${productId(p.slug)}, ${q(img.url)}, ${q(img.alt)}, ${n})`).join(",\n") + ";",
  );
  if (p.sizes.length) {
    lines.push(
      "insert into public.product_sizes (product_id, label, sort_order) values",
      p.sizes.map((s, n) => `  (${productId(p.slug)}, ${q(s)}, ${n})`).join(",\n") + ";",
    );
  }
});
lines.push("", "commit;", "");
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n"));
console.log(`Đã tạo supabase/seed.sql (${sampleProducts.length} sản phẩm)`);
