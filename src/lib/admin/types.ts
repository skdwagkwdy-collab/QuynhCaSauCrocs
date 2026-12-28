/** Kiểu dữ liệu của trang quản trị, dùng cả ở máy chủ và trình duyệt. */
import type { ProductImage } from "@/lib/types";

export type AdminCategory = { id: string; name: string; productCount: number };

/** Một dòng trong danh sách sản phẩm. */
export type AdminProductRow = {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
  categoryId: string;
  categoryName: string;
  cover: string | null;
};

/** Nội dung biểu mẫu sản phẩm gửi lên máy chủ. */
export type ProductInput = {
  name: string;
  description: string;
  price: number;
  isActive: boolean;
  categoryId: string;
  images: ProductImage[];
  sizes: string[];
};

export type AdminProduct = ProductInput & { id: string; slug: string; updatedAt: string };

/** Kết quả của một thao tác: không có error nghĩa là đã lưu. */
export type ActionResult = { error?: string; ok?: boolean };

/** needCode: mật khẩu đúng, còn thiếu mã xác thực 2 lớp. */
export type LoginResult = ActionResult & { needCode?: boolean };

export const LIMITS = { name: 120, description: 5000, alt: 200, size: 20, images: 12, sizes: 40, price: 2_000_000_000 };
