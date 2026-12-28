-- Bảng dữ liệu cho trang bán hàng.
-- Chạy trong Supabase: SQL Editor > New query > dán toàn bộ file > Run.
--
-- An toàn mặc định: Row Level Security bật ở mọi bảng, khách chỉ ĐỌC được sản phẩm đang bán.
-- Quyền thêm/sửa/xóa cho Admin thuộc phần trang quản trị, sẽ nằm ở file migration tiếp theo.

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (length(trim(name)) > 0),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table public.products (
  id          uuid primary key default gen_random_uuid(),
  -- "restrict": không cho xóa danh mục khi còn sản phẩm bên trong, tránh mất dữ liệu.
  category_id uuid not null references public.categories (id) on delete restrict,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (length(trim(name)) > 0),
  description text not null default '',
  price       integer not null check (price >= 0), -- đơn vị: đồng
  is_active   boolean not null default true,       -- false = tạm ẩn khỏi trang bán hàng
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  url         text not null,
  alt         text not null default '',
  sort_order  integer not null default 0 -- ảnh nhỏ nhất là ảnh đại diện
);
create index product_images_product_id_idx on public.product_images (product_id);

create table public.product_sizes (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  label       text not null check (length(trim(label)) > 0), -- "39", "105 cm", "M"
  sort_order  integer not null default 0,
  unique (product_id, label)
);

-- Phân quyền đọc cho khách
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.product_sizes  enable row level security;

grant select on public.categories, public.products, public.product_images, public.product_sizes
  to anon, authenticated;

create policy "Ai cũng xem được danh mục" on public.categories
  for select to anon, authenticated using (true);

create policy "Ai cũng xem được sản phẩm đang bán" on public.products
  for select to anon, authenticated using (is_active);

create policy "Ai cũng xem được ảnh của sản phẩm đang bán" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "Ai cũng xem được size của sản phẩm đang bán" on public.product_sizes
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));
