/** Câu báo lỗi hoặc báo đã xong, trình đọc màn hình sẽ đọc ngay. */
export function Notice({ error, success }: { error?: string; success?: string | false }) {
  if (error) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-red-800">{error}</p>;
  if (success) return <p role="status" className="rounded-xl bg-moss/10 px-4 py-3 text-moss-dark">{success}</p>;
  return null;
}
