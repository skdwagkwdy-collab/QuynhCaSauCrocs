/**
 * Service worker tối giản: chỉ giữ một trang báo mất mạng.
 * Không lưu đệm sản phẩm hay giá, nên khách luôn thấy thông tin mới nhất.
 * Đổi nội dung mat-mang.html thì tăng số phiên bản dưới đây.
 */
const CACHE = "quynh-ca-sau-v1";
const OFFLINE = "/mat-mang.html";
// Chỉ can thiệp vào trang của khách. Mọi đường dẫn khác đi thẳng tới máy chủ.
const SHOP = /^\/(san-pham(\/.*)?)?$/;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(OFFLINE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode !== "navigate" || !SHOP.test(new URL(request.url).pathname)) return;
  event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
});
