-- DỮ LIỆU MẪU, tạo tự động từ src/data/sample-data.ts (npm run tao-seed). Không sửa tay.
-- Chạy MỘT LẦN, sau migrations/0001_catalog.sql. Tên, giá, size đều là phỏng đoán.
begin;

insert into public.categories (slug, name, sort_order) values
  ('giay', 'Giày', 0),
  ('dep', 'Dép', 1),
  ('phu-kien', 'Phụ kiện', 2);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'giay-luoi-van-ca-sau', 'Giày lười vân cá sấu', 'Giày lười nam màu nâu, mặt da dập vân cá sấu. Quai ngang có khóa nhỏ, xỏ chân là đi, không cần buộc dây.
Đế cao su thấp, hợp đi làm và đi tiệc.', 1290000, now() - interval '0 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '/anh-mau/giay-luoi-van-ca-sau-1.svg', 'Giày lười vân cá sấu, nhìn ngang', 0),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '/anh-mau/giay-luoi-van-ca-sau-2.svg', 'Giày lười vân cá sấu, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '/anh-mau/giay-luoi-van-ca-sau-3.svg', 'Giày lười vân cá sấu, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '38', 0),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '39', 1),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '40', 2),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '41', 3),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '42', 4),
  ((select id from public.products where slug = 'giay-luoi-van-ca-sau'), '43', 5);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'dep'), 'dep-quai-ngang', 'Dép quai ngang vân cá sấu', 'Dép quai ngang bản rộng, vân dập nổi màu đen. Lót trong êm, mang trong nhà hay ra phố đều tiện.', 590000, now() - interval '1 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'dep-quai-ngang'), '/anh-mau/dep-quai-ngang-1.svg', 'Dép quai ngang vân cá sấu, nhìn ngang', 0),
  ((select id from public.products where slug = 'dep-quai-ngang'), '/anh-mau/dep-quai-ngang-2.svg', 'Dép quai ngang vân cá sấu, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'dep-quai-ngang'), '/anh-mau/dep-quai-ngang-3.svg', 'Dép quai ngang vân cá sấu, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'dep-quai-ngang'), '38', 0),
  ((select id from public.products where slug = 'dep-quai-ngang'), '39', 1),
  ((select id from public.products where slug = 'dep-quai-ngang'), '40', 2),
  ((select id from public.products where slug = 'dep-quai-ngang'), '41', 3),
  ((select id from public.products where slug = 'dep-quai-ngang'), '42', 4),
  ((select id from public.products where slug = 'dep-quai-ngang'), '43', 5),
  ((select id from public.products where slug = 'dep-quai-ngang'), '44', 6);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'phu-kien'), 'that-lung-van-ca-sau', 'Thắt lưng vân cá sấu', 'Thắt lưng bản 3,5 cm, khóa kim màu bạc. Chọn dài hơn vòng eo khoảng 10 đến 15 cm để cài vừa lỗ giữa.', 690000, now() - interval '2 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '/anh-mau/that-lung-van-ca-sau-1.svg', 'Thắt lưng vân cá sấu, nhìn ngang', 0),
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '/anh-mau/that-lung-van-ca-sau-2.svg', 'Thắt lưng vân cá sấu, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '/anh-mau/that-lung-van-ca-sau-3.svg', 'Thắt lưng vân cá sấu, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '95 cm', 0),
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '105 cm', 1),
  ((select id from public.products where slug = 'that-lung-van-ca-sau'), '115 cm', 2);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'sneaker-trang', 'Sneaker trắng cổ thấp', 'Sneaker trắng dáng cơ bản, phối được với hầu hết quần áo. Nam nữ đều mang được.', 650000, now() - interval '3 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'sneaker-trang'), '/anh-mau/sneaker-trang-1.svg', 'Sneaker trắng cổ thấp, nhìn ngang', 0),
  ((select id from public.products where slug = 'sneaker-trang'), '/anh-mau/sneaker-trang-2.svg', 'Sneaker trắng cổ thấp, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'sneaker-trang'), '/anh-mau/sneaker-trang-3.svg', 'Sneaker trắng cổ thấp, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'sneaker-trang'), '35', 0),
  ((select id from public.products where slug = 'sneaker-trang'), '36', 1),
  ((select id from public.products where slug = 'sneaker-trang'), '37', 2),
  ((select id from public.products where slug = 'sneaker-trang'), '38', 3),
  ((select id from public.products where slug = 'sneaker-trang'), '39', 4),
  ((select id from public.products where slug = 'sneaker-trang'), '40', 5),
  ((select id from public.products where slug = 'sneaker-trang'), '41', 6),
  ((select id from public.products where slug = 'sneaker-trang'), '42', 7),
  ((select id from public.products where slug = 'sneaker-trang'), '43', 8);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'giay-cao-got', 'Giày cao gót mũi nhọn', 'Gót cao 7 cm, mũi nhọn, màu đỏ rượu. Phần gót có lót mềm để đỡ cọ chân.', 720000, now() - interval '4 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'giay-cao-got'), '/anh-mau/giay-cao-got-1.svg', 'Giày cao gót mũi nhọn, nhìn ngang', 0),
  ((select id from public.products where slug = 'giay-cao-got'), '/anh-mau/giay-cao-got-2.svg', 'Giày cao gót mũi nhọn, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'giay-cao-got'), '/anh-mau/giay-cao-got-3.svg', 'Giày cao gót mũi nhọn, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'giay-cao-got'), '35', 0),
  ((select id from public.products where slug = 'giay-cao-got'), '36', 1),
  ((select id from public.products where slug = 'giay-cao-got'), '37', 2),
  ((select id from public.products where slug = 'giay-cao-got'), '38', 3),
  ((select id from public.products where slug = 'giay-cao-got'), '39', 4);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'dep'), 'sandal-quai-hau', 'Sandal quai hậu', 'Sandal hai quai có quai hậu cài khóa, chỉnh được độ ôm. Đế bằng, đi bộ nhiều vẫn dễ chịu.', 480000, now() - interval '5 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'sandal-quai-hau'), '/anh-mau/sandal-quai-hau-1.svg', 'Sandal quai hậu, nhìn ngang', 0),
  ((select id from public.products where slug = 'sandal-quai-hau'), '/anh-mau/sandal-quai-hau-2.svg', 'Sandal quai hậu, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'sandal-quai-hau'), '/anh-mau/sandal-quai-hau-3.svg', 'Sandal quai hậu, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'sandal-quai-hau'), '35', 0),
  ((select id from public.products where slug = 'sandal-quai-hau'), '36', 1),
  ((select id from public.products where slug = 'sandal-quai-hau'), '37', 2),
  ((select id from public.products where slug = 'sandal-quai-hau'), '38', 3),
  ((select id from public.products where slug = 'sandal-quai-hau'), '39', 4),
  ((select id from public.products where slug = 'sandal-quai-hau'), '40', 5);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'phu-kien'), 'vi-gap', 'Ví gập vân cá sấu', 'Ví gập đôi màu nâu, có khuy bấm. Bên trong có ngăn tiền và các ngăn thẻ.', 450000, now() - interval '6 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'vi-gap'), '/anh-mau/vi-gap-1.svg', 'Ví gập vân cá sấu, nhìn ngang', 0),
  ((select id from public.products where slug = 'vi-gap'), '/anh-mau/vi-gap-2.svg', 'Ví gập vân cá sấu, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'vi-gap'), '/anh-mau/vi-gap-3.svg', 'Ví gập vân cá sấu, cận cảnh chất liệu', 2);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'boot-chelsea', 'Boot Chelsea cổ chun', 'Boot cổ ngắn màu xanh rêu, hai bên có chun co giãn nên xỏ vào nhanh. Đế có rãnh chống trượt.', 1150000, now() - interval '7 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'boot-chelsea'), '/anh-mau/boot-chelsea-1.svg', 'Boot Chelsea cổ chun, nhìn ngang', 0),
  ((select id from public.products where slug = 'boot-chelsea'), '/anh-mau/boot-chelsea-2.svg', 'Boot Chelsea cổ chun, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'boot-chelsea'), '/anh-mau/boot-chelsea-3.svg', 'Boot Chelsea cổ chun, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'boot-chelsea'), '37', 0),
  ((select id from public.products where slug = 'boot-chelsea'), '38', 1),
  ((select id from public.products where slug = 'boot-chelsea'), '39', 2),
  ((select id from public.products where slug = 'boot-chelsea'), '40', 3),
  ((select id from public.products where slug = 'boot-chelsea'), '41', 4),
  ((select id from public.products where slug = 'boot-chelsea'), '42', 5),
  ((select id from public.products where slug = 'boot-chelsea'), '43', 6);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'dep'), 'dep-quai-ngang-nu', 'Dép quai ngang màu kem', 'Dép nữ quai ngang màu kem, viền chỉ may nổi. Đế nhẹ, dễ lau sạch.', 320000, now() - interval '8 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '/anh-mau/dep-quai-ngang-nu-1.svg', 'Dép quai ngang màu kem, nhìn ngang', 0),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '/anh-mau/dep-quai-ngang-nu-2.svg', 'Dép quai ngang màu kem, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '/anh-mau/dep-quai-ngang-nu-3.svg', 'Dép quai ngang màu kem, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '35', 0),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '36', 1),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '37', 2),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '38', 3),
  ((select id from public.products where slug = 'dep-quai-ngang-nu'), '39', 4);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'giay-luoi-da-tron', 'Giày lười da trơn', 'Giày lười màu đen, mặt da trơn, dáng gọn. Hợp quần tây và quần jean.', 980000, now() - interval '9 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '/anh-mau/giay-luoi-da-tron-1.svg', 'Giày lười da trơn, nhìn ngang', 0),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '/anh-mau/giay-luoi-da-tron-2.svg', 'Giày lười da trơn, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '/anh-mau/giay-luoi-da-tron-3.svg', 'Giày lười da trơn, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '38', 0),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '39', 1),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '40', 2),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '41', 3),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '42', 4),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '43', 5),
  ((select id from public.products where slug = 'giay-luoi-da-tron'), '44', 6);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'dep'), 'dep-xo-ngon', 'Dép xỏ ngón quai da', 'Dép xỏ ngón quai màu nâu, đế hai lớp. Nhẹ, hợp đi biển và đi chơi cuối tuần.', 250000, now() - interval '10 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'dep-xo-ngon'), '/anh-mau/dep-xo-ngon-1.svg', 'Dép xỏ ngón quai da, nhìn ngang', 0),
  ((select id from public.products where slug = 'dep-xo-ngon'), '/anh-mau/dep-xo-ngon-2.svg', 'Dép xỏ ngón quai da, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'dep-xo-ngon'), '/anh-mau/dep-xo-ngon-3.svg', 'Dép xỏ ngón quai da, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'dep-xo-ngon'), '38', 0),
  ((select id from public.products where slug = 'dep-xo-ngon'), '39', 1),
  ((select id from public.products where slug = 'dep-xo-ngon'), '40', 2),
  ((select id from public.products where slug = 'dep-xo-ngon'), '41', 3),
  ((select id from public.products where slug = 'dep-xo-ngon'), '42', 4),
  ((select id from public.products where slug = 'dep-xo-ngon'), '43', 5);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'giay'), 'sneaker-xam', 'Sneaker xám đế trắng', 'Sneaker phối hai tông xám, đế trắng dày vừa phải. Có dây buộc.', 690000, now() - interval '11 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'sneaker-xam'), '/anh-mau/sneaker-xam-1.svg', 'Sneaker xám đế trắng, nhìn ngang', 0),
  ((select id from public.products where slug = 'sneaker-xam'), '/anh-mau/sneaker-xam-2.svg', 'Sneaker xám đế trắng, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'sneaker-xam'), '/anh-mau/sneaker-xam-3.svg', 'Sneaker xám đế trắng, cận cảnh chất liệu', 2);
insert into public.product_sizes (product_id, label, sort_order) values
  ((select id from public.products where slug = 'sneaker-xam'), '36', 0),
  ((select id from public.products where slug = 'sneaker-xam'), '37', 1),
  ((select id from public.products where slug = 'sneaker-xam'), '38', 2),
  ((select id from public.products where slug = 'sneaker-xam'), '39', 3),
  ((select id from public.products where slug = 'sneaker-xam'), '40', 4),
  ((select id from public.products where slug = 'sneaker-xam'), '41', 5),
  ((select id from public.products where slug = 'sneaker-xam'), '42', 6),
  ((select id from public.products where slug = 'sneaker-xam'), '43', 7);

insert into public.products (category_id, slug, name, description, price, created_at) values
  ((select id from public.categories where slug = 'phu-kien'), 'bo-cham-soc-giay', 'Bộ xi và bàn chải giày', 'Gồm một hộp xi không màu và một bàn chải. Dùng cho giày da, ví và thắt lưng.', 180000, now() - interval '12 minutes');
insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'bo-cham-soc-giay'), '/anh-mau/bo-cham-soc-giay-1.svg', 'Bộ xi và bàn chải giày, nhìn ngang', 0),
  ((select id from public.products where slug = 'bo-cham-soc-giay'), '/anh-mau/bo-cham-soc-giay-2.svg', 'Bộ xi và bàn chải giày, hai chiếc đặt cạnh nhau', 1),
  ((select id from public.products where slug = 'bo-cham-soc-giay'), '/anh-mau/bo-cham-soc-giay-3.svg', 'Bộ xi và bàn chải giày, cận cảnh chất liệu', 2);

commit;
