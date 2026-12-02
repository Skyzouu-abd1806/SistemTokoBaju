export type ClothingSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "30" | "32" | "34";

export type AdminTab = "ringkasan" | "kategori" | "produk" | "transaksi";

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
}

export interface TransactionItem {
  productName: string;
  variant: string;
  quantity: number;
  price: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string;
  cashier: string;
  paymentMethod: "Tunai" | "QRIS" | "Transfer";
  items: TransactionItem[];
  total: number;
}
