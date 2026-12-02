import type { Category, Product, Transaction } from "@/types";

export const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Pria", description: "Kategori pakaian pria", productCount: 2 },
  { id: "cat-2", name: "Wanita", description: "Kategori pakaian wanita", productCount: 2 },
  { id: "cat-3", name: "Unisex", description: "Kategori pakaian unisex", productCount: 1 },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    code: "P001",
    name: "Kemeja Oxford",
    category: "Pria",
    size: "M",
    color: "Putih",
    price: 120000,
    stock: 15,
    iconType: "shirt",
  },
  {
    id: "prod-2",
    code: "P002",
    name: "Kaos Basic",
    category: "Unisex",
    size: "L",
    color: "Hitam",
    price: 75000,
    stock: 20,
    iconType: "tshirt",
  },
  {
    id: "prod-3",
    code: "P003",
    name: "Hijab Voal",
    category: "Wanita",
    size: "All Size",
    color: "Coklat",
    price: 65000,
    stock: 18,
    iconType: "hijab",
  },
  {
    id: "prod-4",
    code: "P004",
    name: "Celana Jeans",
    category: "Pria",
    size: "32",
    color: "Biru",
    price: 180000,
    stock: 10,
    iconType: "pants",
  },
  {
    id: "prod-5",
    code: "P005",
    name: "Dress Casual",
    category: "Wanita",
    size: "M",
    color: "Maroon",
    price: 150000,
    stock: 8,
    iconType: "dress",
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "trx-1",
    invoiceNumber: "INV-20261202-001",
    date: "02 Des 2026, 10:15",
    cashier: "Kasir 1",
    paymentMethod: "QRIS",
    items: [
      {
        productName: "Dress Casual",
        variant: "M / Maroon",
        quantity: 1,
        price: 185000,
      },
    ],
    total: 185000,
  },
  {
    id: "trx-2",
    invoiceNumber: "INV-20261202-002",
    date: "02 Des 2026, 13:40",
    cashier: "Kasir 1",
    paymentMethod: "Tunai",
    items: [
      {
        productName: "Celana Chino Slim",
        variant: "32 / Khaki",
        quantity: 1,
        price: 180000,
      },
    ],
    total: 180000,
  },
];
