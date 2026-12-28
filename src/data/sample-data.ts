/**
 * DỮ LIỆU MẪU: tên, giá, size và mô tả đều là phỏng đoán để xem thử giao diện.
 * Web chỉ dùng file này khi chưa cài Supabase. File supabase/seed.sql cũng được tạo từ đây
 * (chạy: npm run tao-seed).
 */
import type { Category, Product } from "../lib/types";

const giay: Category = { id: "c1", slug: "giay", name: "Giày" };
const dep: Category = { id: "c2", slug: "dep", name: "Dép" };
const phuKien: Category = { id: "c3", slug: "phu-kien", name: "Phụ kiện" };

export const sampleCategories: Category[] = [giay, dep, phuKien];

/** Tạo dãy size liên tiếp: range(38, 40) -> ["38", "39", "40"] */
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

/** Mỗi sản phẩm mẫu có 3 ảnh minh họa trong public/anh-mau/ */
const images = (slug: string, name: string) => [
  { url: `/anh-mau/${slug}-1.svg`, alt: `${name}, nhìn ngang` },
  { url: `/anh-mau/${slug}-2.svg`, alt: `${name}, hai chiếc đặt cạnh nhau` },
  { url: `/anh-mau/${slug}-3.svg`, alt: `${name}, cận cảnh chất liệu` },
];

type Draft = [slug: string, name: string, category: Category, price: number, sizes: string[], description: string];

// Sắp xếp từ mới đến cũ.
const drafts: Draft[] = [
  ["giay-luoi-van-ca-sau", "Giày lười vân cá sấu", giay, 1290000, range(38, 43),
    "Giày lười nam màu nâu, mặt da dập vân cá sấu. Quai ngang có khóa nhỏ, xỏ chân là đi, không cần buộc dây.\nĐế cao su thấp, hợp đi làm và đi tiệc."],
  ["dep-quai-ngang", "Dép quai ngang vân cá sấu", dep, 590000, range(38, 44),
    "Dép quai ngang bản rộng, vân dập nổi màu đen. Lót trong êm, mang trong nhà hay ra phố đều tiện."],
  ["that-lung-van-ca-sau", "Thắt lưng vân cá sấu", phuKien, 690000, ["95 cm", "105 cm", "115 cm"],
    "Thắt lưng bản 3,5 cm, khóa kim màu bạc. Chọn dài hơn vòng eo khoảng 10 đến 15 cm để cài vừa lỗ giữa."],
  ["sneaker-trang", "Sneaker trắng cổ thấp", giay, 650000, range(35, 43),
    "Sneaker trắng dáng cơ bản, phối được với hầu hết quần áo. Nam nữ đều mang được."],
  ["giay-cao-got", "Giày cao gót mũi nhọn", giay, 720000, range(35, 39),
    "Gót cao 7 cm, mũi nhọn, màu đỏ rượu. Phần gót có lót mềm để đỡ cọ chân."],
  ["sandal-quai-hau", "Sandal quai hậu", dep, 480000, range(35, 40),
    "Sandal hai quai có quai hậu cài khóa, chỉnh được độ ôm. Đế bằng, đi bộ nhiều vẫn dễ chịu."],
  ["vi-gap", "Ví gập vân cá sấu", phuKien, 450000, [],
    "Ví gập đôi màu nâu, có khuy bấm. Bên trong có ngăn tiền và các ngăn thẻ."],
  ["boot-chelsea", "Boot Chelsea cổ chun", giay, 1150000, range(37, 43),
    "Boot cổ ngắn màu xanh rêu, hai bên có chun co giãn nên xỏ vào nhanh. Đế có rãnh chống trượt."],
  ["dep-quai-ngang-nu", "Dép quai ngang màu kem", dep, 320000, range(35, 39),
    "Dép nữ quai ngang màu kem, viền chỉ may nổi. Đế nhẹ, dễ lau sạch."],
  ["giay-luoi-da-tron", "Giày lười da trơn", giay, 980000, range(38, 44),
    "Giày lười màu đen, mặt da trơn, dáng gọn. Hợp quần tây và quần jean."],
  ["dep-xo-ngon", "Dép xỏ ngón quai da", dep, 250000, range(38, 43),
    "Dép xỏ ngón quai màu nâu, đế hai lớp. Nhẹ, hợp đi biển và đi chơi cuối tuần."],
  ["sneaker-xam", "Sneaker xám đế trắng", giay, 690000, range(36, 43),
    "Sneaker phối hai tông xám, đế trắng dày vừa phải. Có dây buộc."],
  ["bo-cham-soc-giay", "Bộ xi và bàn chải giày", phuKien, 180000, [],
    "Gồm một hộp xi không màu và một bàn chải. Dùng cho giày da, ví và thắt lưng."],
];

export const sampleProducts: Product[] = drafts.map(
  ([slug, name, category, price, sizes, description], i) => ({
    id: `p${i + 1}`, slug, name, category, price, sizes, description, images: images(slug, name),
  }),
);
