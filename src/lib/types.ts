/** Kiểu dữ liệu dùng chung cho trang bán hàng (và trang quản trị sau này). */

export type Category = {
  id: string;
  slug: string;
  name: string;
};

export type ProductImage = {
  url: string;
  /** Mô tả ảnh cho người dùng trình đọc màn hình và Google. */
  alt: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Giá bán, đơn vị đồng (số nguyên). */
  price: number;
  category: Category;
  images: ProductImage[];
  /** Các size đang có, ví dụ ["38", "39"]. Mảng rỗng = sản phẩm không chia size. */
  sizes: string[];
};
