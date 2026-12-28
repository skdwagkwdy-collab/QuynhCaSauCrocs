/**
 * Tạo tài khoản quản trị, hoặc đặt lại mật khẩu (và tắt xác thực 2 lớp) nếu tên đã có. Chạy: npm run tao-admin
 * Mật khẩu được băm Argon2id ngay trên máy này, chỉ chuỗi băm được gửi lên cơ sở dữ liệu.
 */
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { hash } from "@node-rs/argon2";
import { createClient } from "@supabase/supabase-js";

const options = JSON.parse(readFileSync(new URL("../src/lib/admin/argon2-options.json", import.meta.url), "utf8"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};
if (!url || !key) stop("Hãy điền NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SECRET_KEY trong .env.local trước.");

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
let hidden = false;
const write = rl._writeToOutput?.bind(rl);
// Không hiện mật khẩu khi gõ
if (write) rl._writeToOutput = (s) => { if (!hidden) write(s); };

async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value = "" } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  return value;
}

const username = (await ask("Tên đăng nhập: ")).trim().toLowerCase();
if (!/^[a-z0-9._-]{3,40}$/.test(username)) stop("Tên đăng nhập dài 3 đến 40 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang, gạch dưới.");
const password = await ask("Mật khẩu (ít nhất 10 ký tự, không hiện khi gõ): ", true);
if (password.length < 10 || password.length > 128) stop("Mật khẩu cần từ 10 đến 128 ký tự.");
if ((await ask("Nhập lại mật khẩu: ", true)) !== password) stop("Hai lần nhập không giống nhau.");
rl.close();

const supabase = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await supabase
  .from("admin_users")
  .upsert({ username, password_hash: await hash(password, options), is_active: true, totp_secret: null, totp_pending: null }, { onConflict: "username" })
  .select("id")
  .single();
if (error) stop(`Chưa tạo được tài khoản: ${error.message}\nKiểm tra đã chạy supabase/migrations/0002_admin.sql chưa.`);

await supabase.from("admin_recovery_codes").delete().eq("admin_id", data.id);
// Đặt lại mật khẩu thì đăng xuất mọi thiết bị đang dùng mật khẩu cũ
const { error: sessionError } = await supabase.from("admin_sessions").delete().eq("admin_id", data.id);
if (sessionError) stop(`Đã lưu mật khẩu, nhưng chưa đăng xuất được các thiết bị cũ: ${sessionError.message}`);
console.log(`\nXong. Mở /admin và đăng nhập bằng tên "${username}".`);
