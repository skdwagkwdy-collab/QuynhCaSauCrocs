-- Tăng bảo mật: xác thực 2 lớp cho Admin, thu lại quyền ghi thừa của khách, khóa đăng nhập theo địa chỉ mạng.
-- Chạy SAU 0002_admin.sql và TRƯỚC khi đưa bản web có xác thực 2 lớp lên mạng. Bản web cũ vẫn chạy bình thường.

begin;

-- 1. Xác thực 2 lớp (mã 6 số đổi mỗi 30 giây, chuẩn TOTP).
alter table public.admin_users
  add column totp_secret    text,                       -- null = chưa bật
  add column totp_pending   text,                       -- khóa vừa tạo, chờ nhập mã đầu tiên để xác nhận
  add column totp_last_step bigint not null default 0;  -- mã đã dùng thì không dùng lại được

-- Mã dự phòng khi mất điện thoại. Chỉ lưu mã băm, mỗi mã dùng một lần rồi bị xóa.
create table public.admin_recovery_codes (
  code_hash  text primary key,
  admin_id   uuid not null references public.admin_users (id) on delete cascade
);
create index admin_recovery_codes_admin_id_idx on public.admin_recovery_codes (admin_id);
alter table public.admin_recovery_codes enable row level security;
revoke all on public.admin_recovery_codes from public, anon, authenticated;
grant select, insert, update, delete on public.admin_recovery_codes to service_role;

-- 2. Supabase mặc định cấp cả quyền ghi cho khách, chỉ RLS chặn lại. Thu hẳn để có hai lớp chặn.
revoke all on public.categories, public.products, public.product_images, public.product_sizes
  from anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.product_sizes
  to anon, authenticated;

-- 3. Trước đây 10 lần sai là khóa tên đăng nhập với MỌI người, nên kẻ phá có thể cố tình khóa Admin thật.
--    Giờ 10 lần tính cho từng cặp tên và địa chỉ mạng, 30 lần cho một địa chỉ, 50 lần cho một tên.
create or replace function public.admin_login_begin(p_username text, p_ip text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- Xếp hàng các lần thử cùng lúc, để không lách được giới hạn bằng cách gửi dồn dập.
  perform pg_advisory_xact_lock(hashtext('admin_login'));
  delete from public.admin_login_attempts where created_at < now() - interval '15 minutes';
  if (select count(*) from public.admin_login_attempts where username = p_username and ip = p_ip) >= 10
     or (select count(*) from public.admin_login_attempts where ip = p_ip) >= 30
     or (select count(*) from public.admin_login_attempts where username = p_username) >= 50 then
    return false;
  end if;
  insert into public.admin_login_attempts (username, ip) values (p_username, p_ip);
  return true;
end;
$$;

commit;
