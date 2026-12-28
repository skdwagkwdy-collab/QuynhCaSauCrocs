/**
 * Gom trang bán hàng thành MỘT file index.html, mở thẳng bằng trình duyệt, không cần máy chủ.
 * Chạy: npm run tao-index  ->  kết quả: mot-file/index.html
 */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const here = join(root, "scripts/mot-file");
const read = (path) => readFileSync(join(root, path), "utf8");
const dataUri = (type, bytes) => `data:${type};base64,${bytes.toString("base64")}`;

// 1. Ảnh mẫu -> nhúng thẳng vào file
const images = Object.fromEntries(
  readdirSync(join(root, "public/anh-mau")).filter((f) => f.endsWith(".svg")).map((f) => {
    // Bỏ <metadata> (nếu có) và khoảng trắng thừa cho nhẹ
    const svg = read(`public/anh-mau/${f}`).replace(/<metadata>.*?<\/metadata>/s, "").replace(/\s*\n\s*/g, " ");
    return [`/anh-mau/${f}`, dataUri("image/svg+xml", Buffer.from(svg))];
  }),
);

// 2. Code: dùng lại src/, thay các phần chỉ có trong Next.js bằng bản nhỏ trong thay-the/
const replace = {
  "next/link": "next-link.tsx", "next/form": "next-form.tsx", "next/image": "next-image.tsx",
  "next/navigation": "next-navigation.ts", "next/cache": "next-cache.ts",
  "@supabase/supabase-js": "supabase.ts",
};
const js = await build({
  entryPoints: [join(here, "main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2022", jsx: "automatic",
  charset: "utf8", logLevel: "warning", legalComments: "none",
  tsconfig: join(root, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
  plugins: [{
    name: "mot-file",
    setup(b) {
      b.onResolve({ filter: /^(next\/|@supabase\/)/ }, ({ path }) =>
        replace[path] ? { path: join(here, "thay-the", replace[path]) } : undefined);
      b.onResolve({ filter: /\/product-url$/ }, () => ({ path: join(here, "thay-the/product-url.ts") }));
      b.onResolve({ filter: /^anh-nhung-san$/ }, () => ({ path: "images", namespace: "images" }));
      b.onLoad({ filter: /.*/, namespace: "images" }, () => ({ contents: JSON.stringify(images), loader: "json" }));
    },
  }],
});

// 3. CSS và font Be Vietnam Pro
const cssFile = join(tmpdir(), "quynh-ca-sau.css");
execFileSync(process.execPath, [join(root, "node_modules/@tailwindcss/cli/dist/index.mjs"), "-i", join(root, "src/app/globals.css"), "-o", cssFile, "--minify"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
const fontDir = "node_modules/@fontsource/be-vietnam-pro/";
const fonts = [400, 500, 600, 700].flatMap((weight) =>
  [...read(`${fontDir}${weight}.css`).matchAll(/@font-face\s*{[^}]*}/g)]
    .map(([rule]) => rule)
    .filter((rule) => /-(latin|vietnamese)-\d/.test(rule))
    .map((rule) => rule.replace(/url\(\.\/(files\/[^)]+\.woff2)\)[^;]*/, (_, file) =>
      `url(${dataUri("font/woff2", readFileSync(join(root, fontDir, file)))}) format("woff2")`)),
);
const css = `${fonts.join("")}:root{--font-be-vietnam-pro:"Be Vietnam Pro";color-scheme:light}${readFileSync(cssFile, "utf8")}`;

// 4. Ghép lại
const icon = dataUri("image/svg+xml", Buffer.from(read("src/app/icon.svg").replace(/<metadata>.*?<\/metadata>/s, "")));
const html = `<!DOCTYPE html>
<html lang="vi" class="antialiased">
<head>
<meta charset="utf-8">
<title>Quỳnh cá sấu | Giày, dép và phụ kiện</title>
<meta name="claude:search" content="Trang bán giày, dép và phụ kiện tiếng Việt, bản xem thử với sản phẩm và giá mẫu. Xem danh mục, lọc theo size và khoảng giá, tìm theo tên, mở chi tiết sản phẩm và nhắn shop qua Zalo hoặc Messenger. Giao diện tối giản nền trắng xám, màu nhấn xanh rêu. Online shoe shop, storefront, catalog.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#eef0f0">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Quỳnh cá sấu">
<link rel="apple-touch-icon" href="${dataUri("image/png", readFileSync(join(root, "public/bieu-tuong/apple-touch-icon.png")))}">
<link rel="icon" href="${icon}">
<!-- File này được tạo tự động từ mã nguồn (npm run tao-index). Muốn sửa giao diện hay sản phẩm, hãy sửa trong src/ rồi tạo lại. -->
<style>${css}</style>
</head>
<body>
<div id="web">
<!-- Chỉ thấy đoạn này khi trình xem file không chạy JavaScript -->
<p style="max-width:32rem;margin:20vh auto;padding:0 1.5rem;font-size:1.125rem">Nếu trang dừng ở đây, bạn đang mở bằng trình xem trước file. Hãy mở file này bằng trình duyệt Chrome, Edge, Firefox hoặc Safari trên máy tính.</p>
</div>
<script>${js.outputFiles[0].text}</script>
</body>
</html>
`;
mkdirSync(join(root, "mot-file"), { recursive: true });
writeFileSync(join(root, "mot-file/index.html"), html);
console.log(`Đã tạo mot-file/index.html (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
