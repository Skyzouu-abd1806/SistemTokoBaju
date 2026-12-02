export type ClothingSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "30" | "32" | "34";

export type AdminTab = "ringkasan" | "kategori" | "produk" | "transaksi";

export type KasirTab = "transaksi" | "riwayat";

export interface Category {
  id: string;
  name: string;
  description: string;
  productCount?: number;
}

export interface Product {
  id: string;
  code?: string;
  name: string;
  category: string;
  size: string;
  color: string;
  price: number;
  stock: number;
  iconType?: "dress" | "shirt" | "tshirt" | "pants" | "jacket" | "hijab";
  imageUrl?: string;
}

export interface TransactionItem {
  id: string;
  productCode: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string;
  cashier: string;
  items: TransactionItem[];
  total: number;
  paid: number;
  change: number;
}
