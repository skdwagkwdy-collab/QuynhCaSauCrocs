import { getCatalogVersion } from "@/lib/catalog";

/**
 * Mã phiên bản của dữ liệu sản phẩm, để trang đang mở biết khi nào cần lấy nội dung mới.
 * Được tạo sẵn và lưu đệm như trang bán hàng, nên hỏi thường xuyên vẫn rất nhẹ.
 */
export async function GET() {
  return Response.json({ version: await getCatalogVersion() });
}
