/** "__Host-": trình duyệt chỉ nhận cookie này qua https và chỉ gửi về đúng tên miền của website. */
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-qcs_admin" : "qcs_admin";
