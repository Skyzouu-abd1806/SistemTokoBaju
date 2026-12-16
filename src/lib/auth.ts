export const SESSION_COOKIE_NAME = "toko_pakaian_session";

export type UserRole = "admin" | "kasir";

export const ADMIN_USERNAME = "admin";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "12345";

export const KASIR_USERNAME = "kasir";
export const KASIR_PASSWORD = process.env.KASIR_PASSWORD ?? "kasir123";


