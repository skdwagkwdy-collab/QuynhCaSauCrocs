# Website Quỳnh cá sấu

Website bán giày, dép và phụ kiện: trang chủ, danh mục, lọc theo size và giá, tìm theo tên (gõ không dấu vẫn ra), trang chi tiết, nút nhắn Zalo và Messenger ở mỗi sản phẩm.

Công nghệ: Next.js 16, React 19, Tailwind CSS 4, Supabase (cơ sở dữ liệu), TypeScript.

Trang quản trị nằm ở địa chỉ riêng `/admin`, không có liên kết nào từ trang khách. Ở đó Admin đăng nhập để thêm, sửa, xóa sản phẩm, ảnh, giá, size và danh mục. Cách bật: xem mục 4.

## 1. Chạy thử trên máy

1. Cài [Node.js](https://nodejs.org) bản LTS (từ 20.9 trở lên).
2. Mở Terminal tại thư mục này rồi chạy:

   ```bash
   npm install
   npm run dev
   ```

3. Mở http://localhost:3000.

Chưa cài gì thêm thì web chạy bằng **dữ liệu mẫu**, và có dải đen "Bản xem thử" ở đầu trang nhắc còn thiếu gì. Dải này tự mất khi điền đủ thông tin ở mục 2 và 3.

### Bản một file, không cần cài gì

`npm run tao-index` gom trang bán hàng thành `mot-file/index.html`, chứa sẵn font, ảnh và dữ liệu mẫu. Nhấp đúp để mở bằng trình duyệt trên máy tính.

- iPhone và iPad không mở trực tiếp được file này từ ứng dụng Tệp, cần đưa file lên một địa chỉ web.
- `index.html` ở thư mục gốc của kho là bản một file dành cho GitHub Pages. Lệnh trên không tự ghi đè nó: muốn cập nhật, chép `mot-file/index.html` ra thư mục gốc rồi commit.
- File này không đọc Supabase và không có trang quản trị. Muốn đổi sản phẩm hay giá, sửa `src/data/sample-data.ts` rồi chạy lại lệnh trên.

## 2. Số Zalo và trang Facebook

Số Zalo và trang Facebook của shop đã được ghi sẵn trong `src/config/site.ts`. Khi cần đổi, sửa ở đó, hoặc sao chép file `.env.example` thành `.env.local` rồi điền:

| Tên | Điền gì |
| --- | --- |
| `NEXT_PUBLIC_ZALO_PHONE` | Số điện thoại đang dùng Zalo của shop |
| `NEXT_PUBLIC_MESSENGER_PAGE` | Link hoặc tên trang Facebook |
| `NEXT_PUBLIC_SITE_URL` | Địa chỉ website khi đã đưa lên mạng |

Sửa xong thì tắt và chạy lại `npm run dev`.

Cách hoạt động của hai nút:

- **Messenger** mở khung chat và điền sẵn lời nhắn (tên mẫu, size, giá, link).
- **Zalo** chỉ mở được khung chat, link Zalo không điền sẵn chữ. Vì vậy web sao chép lời nhắn để khách dán vào.

## 3. Nối Supabase để dùng sản phẩm thật

1. Tạo dự án tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, dán và chạy nội dung `supabase/migrations/0001_catalog.sql` để tạo bảng.
3. Nếu muốn có sản phẩm mẫu để thử, chạy tiếp `supabase/seed.sql` (chỉ một lần).
4. Lấy Project URL và **publishable key** (dự án cũ gọi là anon key), điền vào `.env.local`. Không điền secret key hay service_role key vào ô này, vì các biến `NEXT_PUBLIC_` ai vào web cũng đọc được.
5. Chạy lại web.

## 4. Bật trang quản trị

Làm sau mục 3.

1. Trong **SQL Editor** của Supabase, dán và chạy `supabase/migrations/0002_admin.sql`, rồi `0003_bao_mat.sql`.
2. Vào **Project Settings > API Keys**, lấy **secret key** (dự án cũ gọi là service_role key), điền vào dòng `SUPABASE_SECRET_KEY` trong `.env.local`. Khóa này có toàn quyền với dữ liệu, không gửi cho ai.
3. Tạo tài khoản Admin. Lệnh sẽ hỏi tên đăng nhập và mật khẩu:

   ```bash
   npm run tao-admin
   ```

4. Chạy lại web rồi mở http://localhost:3000/admin.

Quên mật khẩu, hoặc mất cả điện thoại lẫn mã dự phòng, thì chạy lại `npm run tao-admin` với đúng tên cũ: lệnh đặt mật khẩu mới và tắt xác thực 2 lớp. Muốn khóa một tài khoản, sửa `is_active` thành `false` trong bảng `admin_users`.

Khi lưu, trang bán hàng đổi theo ngay; điện thoại và máy tính đang mở sẵn web cũng tự đổi trong khoảng 15 giây, không cần tải lại. Sản phẩm nằm trong Supabase nên không cần đưa gì lên GitHub. Sửa thẳng trong Table Editor của Supabase thì có thể mất tới 5 phút.

### Bảo mật

- Mật khẩu băm bằng **Argon2id**. Cơ sở dữ liệu từ chối lưu chuỗi không phải Argon2id.
- Phiên đăng nhập kéo dài 7 ngày, nằm trong cookie `HttpOnly`, `Secure`, `SameSite=Lax`. Cơ sở dữ liệu chỉ giữ mã băm của phiên. Đăng xuất hoặc đổi mật khẩu thì phiên cũ mất hiệu lực ngay.
- Mỗi trang, thao tác lưu và API quản trị đều tự kiểm tra phiên. Khách cầm publishable key chỉ đọc được sản phẩm đang bán.
- **Xác thực 2 lớp** (mã 6 số, chuẩn TOTP): bật ở mục Tài khoản, có 8 mã dự phòng dùng một lần. Đổi tên đăng nhập, đổi mật khẩu, bật hay tắt xác thực 2 lớp đều phải nhập lại mật khẩu.
- Sai 10 lần trong 15 phút thì địa chỉ mạng đó bị chặn đăng nhập vào tên đó. Giới hạn chung là 30 lần cho một địa chỉ mạng và 50 lần cho một tên.
- Mọi trang có Content-Security-Policy: trình duyệt chỉ chạy mã của chính website, và web khác không nhúng được trang này.
- Bản chạy thật (`npm run build` rồi `npm run start`) cần `https://` để đăng nhập, vì cookie chỉ gửi qua kết nối an toàn. Mở bằng `http://` qua mạng nội bộ sẽ không đăng nhập được. Trên máy đang chạy web thì dùng `npm run dev`.

## 5. Đưa lên mạng

### Vercel và Supabase

1. Mở [vercel.com/new](https://vercel.com/new), đăng nhập bằng GitHub, chọn kho này. Ở **Environment Variables** thêm `ADMIN_SETUP_CODE` với một mã tự đặt từ 12 ký tự, rồi bấm **Deploy**. Lúc này web chạy bằng dữ liệu mẫu.
2. Trong dự án trên Vercel, mở **Storage**, tạo cơ sở dữ liệu **Supabase**, chọn vùng Singapore và nối vào dự án. Vercel tự điền địa chỉ và các khóa Supabase, không cần chép tay.
3. Trong **SQL Editor** của Supabase, chạy lần lượt `0001_catalog.sql`, `0002_admin.sql`, `0003_bao_mat.sql` trong `supabase/migrations/`. Muốn có sản phẩm mẫu thì chạy thêm `supabase/seed.sql`.
4. Trên Vercel, mở **Deployments**, bấm **Redeploy** để web nhận các khóa mới.
5. Mở `/admin`, nhập mã ở bước 1 và đặt tên đăng nhập, mật khẩu. Trang tạo tài khoản tự đóng khi đã có một tài khoản. Sau đó nên xóa biến `ADMIN_SETUP_CODE`.

Mỗi lần nhánh `main` trên GitHub thay đổi, Vercel tự cập nhật web. Có tên miền riêng thì thêm ở **Settings > Domains** rồi Redeploy.

Máy chủ đặt ở Singapore (`vercel.json`). Đổi vùng của Supabase thì đổi theo để web không bị chậm.

Gói Hobby miễn phí của Vercel chỉ cho dùng cá nhân, phi thương mại ([điều khoản](https://vercel.com/terms), mục 4). Web bán hàng thật cần gói Pro.

### Máy chủ khác

```bash
npm run build   # tạo bản chạy thật
npm run start   # chạy bản đó
```

Dùng được máy chủ bất kỳ có Node.js. Điền các biến ở mục 2, 3 và 4 **trước khi** build. Lúc build cần có mạng để tải font.

### Lưu ra màn hình chính, mở toàn màn hình

Cần website đã có địa chỉ `https://`. Khi mở từ biểu tượng, web không còn thanh địa chỉ và nút của trình duyệt.

Trên điện thoại, trang chủ có thẻ "Xem toàn màn hình" với nút **Lưu web**:

- **Android (Chrome):** bấm nút là hiện hộp cài đặt. Nếu không hiện, làm theo hướng dẫn trên màn hình.
- **iPhone:** nút mở hướng dẫn từng bước (Chia sẻ > Thêm vào Màn hình chính), vì iPhone không cho web tự cài.

Thẻ này tự ẩn khi web đã mở từ biểu tượng. Khi xem trong tab trình duyệt bình thường thì web không thể tự ẩn thanh địa chỉ. Code nằm ở `src/components/InstallHint.tsx` và `src/lib/install.ts`.

Tên, màu và biểu tượng nằm ở `src/app/cua-hang.webmanifest/route.ts` và `public/bieu-tuong/`. Khi mất mạng, ứng dụng hiện `public/mat-mang.html`.

## 6. Những chỗ đang phỏng đoán, cần sửa

| Nội dung | Sửa ở đâu |
| --- | --- |
| Tên, giá, size, mô tả của 13 sản phẩm mẫu | `src/data/sample-data.ts`, hoặc nhập sản phẩm thật vào Supabase |
| Ảnh sản phẩm (hình vẽ minh họa) | `public/anh-mau/` |
| Câu giới thiệu shop | `src/config/site.ts` |
| Tiêu đề trang chủ và ba bước mua hàng | `src/app/(khach)/page.tsx` |
| Các khoảng giá chọn nhanh (dưới 300k, 300k–700k, trên 700k) | `src/components/FilterPanel.tsx` |

## 7. Cấu trúc thư mục

```
src/
  app/                    Các trang
    (khach)/              Trang của khách, có đầu trang và thanh điều hướng riêng
      page.tsx            Trang chủ
      san-pham/page.tsx   Danh sách, lọc, tìm kiếm
      san-pham/[slug]/    Chi tiết sản phẩm
    admin/                Trang quản trị: đăng nhập, sản phẩm, danh mục, tài khoản
    api/admin/anh/        API tải ảnh, chỉ Admin gọi được
    globals.css           Bảng màu, kiểu chung (đổi màu web ở đây)
  components/             Các phần giao diện: đầu trang, thẻ sản phẩm, bộ lọc, nút liên hệ...
  components/admin/       Giao diện trang quản trị
  config/site.ts          Tên shop, thông tin liên hệ
  data/sample-data.ts     Dữ liệu mẫu
  lib/catalog.ts          Nơi duy nhất đọc sản phẩm (Supabase hoặc dữ liệu mẫu)
  lib/filters.ts          Quy tắc lọc và tìm kiếm
  lib/contact.ts          Tạo link và lời nhắn Zalo, Messenger
  lib/admin/auth.ts       Phiên đăng nhập, kiểm tra quyền Admin
  lib/admin/totp.ts       Xác thực 2 lớp và mã dự phòng
  lib/admin/setup.ts      Điều kiện mở trang tạo Admin đầu tiên
  lib/admin/actions.ts    Mọi thao tác ghi dữ liệu
  proxy.ts                Chặn người chưa đăng nhập ngay ở cửa /admin
supabase/
  migrations/             SQL tạo bảng và phân quyền (0001 bán hàng, 0002 quản trị, 0003 bảo mật)
  seed.sql                Sản phẩm mẫu
scripts/                  Công cụ tạo tài khoản Admin, ảnh mẫu, seed.sql và bản một file (mot-file/)
```

## Lệnh kiểm tra khi sửa code

```bash
npm run lint
npm run typecheck
npm run tao-seed   # tạo lại supabase/seed.sql sau khi sửa dữ liệu mẫu (cần Node 22.18 trở lên)
```
