import type { Category, Product, Transaction } from "@/types";

export const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Dress", description: "Koleksi dress casual dan formal" },
  { id: "cat-2", name: "Kemeja", description: "Kemeja lengan panjang dan pendek" },
  { id: "cat-3", name: "Kaos", description: "Kaos harian bahan katun combed" },
  { id: "cat-4", name: "Celana", description: "Celana chino, jeans, dan bahan" },
  { id: "cat-5", name: "Jaket", description: "Jaket denim, hoodie, dan outerwear" },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Dress Casual",
    category: "Dress",
    size: "M",
    color: "Maroon",
    price: 185000,
    stock: 8,
    iconType: "dress",
  },
  {
    id: "prod-2",
    name: "Kemeja Flanel Kotak",
    category: "Kemeja",
    size: "L",
    color: "Cokelat",
    price: 145000,
    stock: 18,
    iconType: "shirt",
  },
  {
    id: "prod-3",
    name: "Kaos Oversize Basic",
    category: "Kaos",
    size: "M",
    color: "Hitam",
    price: 95000,
    stock: 22,
    iconType: "tshirt",
  },
  {
    id: "prod-4",
    name: "Celana Chino Slim",
    category: "Celana",
    size: "32",
    color: "Khaki",
    price: 180000,
    stock: 11,
    iconType: "pants",
  },
  {
    id: "prod-5",
    name: "Jaket Denim Vintage",
    category: "Jaket",
    size: "XL",
    color: "Biru Tua",
    price: 245000,
    stock: 12,
    iconType: "jacket",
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
