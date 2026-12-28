-- Trang quản trị: tài khoản Admin, phiên đăng nhập, lưu sản phẩm, kho ảnh.
-- Chạy trong Supabase SAU 0001_catalog.sql: SQL Editor > New query > dán toàn bộ file > Run.
--
-- Phân quyền: chỉ máy chủ website (dùng secret key, vai trò service_role) đọc và ghi được các bảng dưới đây.
-- Khách và mọi người cầm publishable key đều bị chặn ở tầng cơ sở dữ liệu.

begin;

-- 1. Tài khoản quản trị. Có dòng trong bảng này và is_active = true mới là Admin.
create table public.admin_users (
  id            uuid primary key default gen_random_uuid(),
  username      text not null unique check (username ~ '^[a-z0-9._-]{3,40}$'),
  -- Chỉ nhận chuỗi băm Argon2id. Lỡ ghi mật khẩu dạng chữ thường thì cơ sở dữ liệu từ chối.
  password_hash text not null check (password_hash like '$argon2id$%'),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- 2. Phiên đăng nhập. Chỉ lưu mã băm SHA-256 của phiên, nên lộ bảng này cũng không đăng nhập được.
create table public.admin_sessions (
  token_hash  text primary key,
  admin_id    uuid not null references public.admin_users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index admin_sessions_admin_id_idx on public.admin_sessions (admin_id);

-- 3. Các lần thử đăng nhập trong 15 phút gần nhất, để chặn dò mật khẩu.
create table public.admin_login_attempts (
  id          bigint generated always as identity primary key,
  username    text not null,
  ip          text not null,
  created_at  timestamptz not null default now()
);
create index admin_login_attempts_created_at_idx on public.admin_login_attempts (created_at);

-- Bật RLS và không tạo policy nào: anon và authenticated không đọc, không ghi được gì.
alter table public.admin_users          enable row level security;
alter table public.admin_sessions       enable row level security;
alter table public.admin_login_attempts enable row level security;
revoke all on public.admin_users, public.admin_sessions, public.admin_login_attempts
  from public, anon, authenticated;

grant select, insert, update, delete on
  public.admin_users, public.admin_sessions, public.admin_login_attempts,
  public.categories, public.products, public.product_images, public.product_sizes
  to service_role;

-- 4. Ghi nhận một lần thử đăng nhập. Trả về false khi đã thử quá nhiều:
--    10 lần cho một tên đăng nhập, hoặc 30 lần từ một địa chỉ mạng, trong 15 phút.
create function public.admin_login_begin(p_username text, p_ip text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- Xếp hàng các lần thử cùng lúc, để không lách được giới hạn bằng cách gửi dồn dập.
  perform pg_advisory_xact_lock(hashtext('admin_login'));
  delete from public.admin_login_attempts where created_at < now() - interval '15 minutes';
  if (select count(*) from public.admin_login_attempts where username = p_username) >= 10
     or (select count(*) from public.admin_login_attempts where ip = p_ip) >= 30 then
    return false;
  end if;
  insert into public.admin_login_attempts (username, ip) values (p_username, p_ip);
  return true;
end;
$$;

-- 5. Lưu sản phẩm cùng ảnh và size trong MỘT giao dịch: hoặc lưu đủ, hoặc không đổi gì.
--    p_id = null là thêm mới. Khi sửa, địa chỉ trang (slug) giữ nguyên để link đã gửi cho khách vẫn mở được.
--    Trả về các ảnh không còn sản phẩm nào dùng, để máy chủ xóa file.
create function public.admin_save_product(p_id uuid, p_data jsonb)
returns text[]
language plpgsql
set search_path = ''
as $$
declare
  v_id       uuid := p_id;
  v_base     text := p_data ->> 'slug';
  v_slug     text := v_base;
  v_n        integer := 1;
  v_old_urls text[];
begin
  if v_id is null then
    perform pg_advisory_xact_lock(hashtext('admin_product_slug'));
    while exists (select 1 from public.products where slug = v_slug) loop
      v_n := v_n + 1;
      v_slug := v_base || '-' || v_n;
    end loop;
    insert into public.products (category_id, slug, name, description, price, is_active)
    values ((p_data ->> 'category_id')::uuid, v_slug, p_data ->> 'name', p_data ->> 'description',
            (p_data ->> 'price')::integer, (p_data ->> 'is_active')::boolean)
    returning id into v_id;
  else
    update public.products set
      category_id = (p_data ->> 'category_id')::uuid,
      name        = p_data ->> 'name',
      description = p_data ->> 'description',
      price       = (p_data ->> 'price')::integer,
      is_active   = (p_data ->> 'is_active')::boolean,
      updated_at  = now()
    where id = v_id;
    if not found then
      raise exception 'Không tìm thấy sản phẩm' using errcode = 'P0002';
    end if;
  end if;

  select coalesce(array_agg(url), '{}') into v_old_urls from public.product_images where product_id = v_id;
  delete from public.product_images where product_id = v_id;
  insert into public.product_images (product_id, url, alt, sort_order)
  select v_id, i.value ->> 'url', i.value ->> 'alt', i.ordinality - 1
  from jsonb_array_elements(p_data -> 'images') with ordinality as i;

  delete from public.product_sizes where product_id = v_id;
  insert into public.product_sizes (product_id, label, sort_order)
  select v_id, s.value, s.ordinality - 1
  from jsonb_array_elements_text(p_data -> 'sizes') with ordinality as s;

  return array(
    select u from unnest(v_old_urls) as u
    where not exists (select 1 from public.product_images where url = u)
  );
end;
$$;

-- Supabase mặc định cho mọi người gọi hàm mới tạo, nên phải thu lại quyền này.
revoke all on function public.admin_login_begin(text, text), public.admin_save_product(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.admin_login_begin(text, text), public.admin_save_product(uuid, jsonb)
  to service_role;

-- 6. Kho ảnh sản phẩm: ai cũng xem được ảnh, chỉ máy chủ website tải lên và xóa được.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anh-san-pham', 'anh-san-pham', true, 4194304, array['image/jpeg', 'image/png', 'image/webp']);

commit;
