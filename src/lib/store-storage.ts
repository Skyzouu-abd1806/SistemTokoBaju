import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
} from "@/lib/mock-store-data";
import type { Category, Product, Transaction } from "@/types";

export const STORAGE_KEYS = {
  categories: "toko_pakaian_categories",
  products: "toko_pakaian_products",
  transactions: "toko_pakaian_transactions",
} as const;

export function loadStoredCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.categories);
    if (!raw) return INITIAL_CATEGORIES;
    const parsed = JSON.parse(raw) as Category[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_CATEGORIES;
  } catch {
    return INITIAL_CATEGORIES;
  }
}

export function loadStoredProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.products);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function loadStoredTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) return INITIAL_TRANSACTIONS;
    const parsed = JSON.parse(raw) as Transaction[];
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (trx) =>
          typeof trx.paid === "number" &&
          typeof trx.change === "number" &&
          Array.isArray(trx.items)
      )
    ) {
      return parsed;
    }
    return INITIAL_TRANSACTIONS;
  } catch {
    return INITIAL_TRANSACTIONS;
  }
}

export function saveStoredCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveStoredProducts(products: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveStoredTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEYS.transactions,
      JSON.stringify(transactions)
    );
  } catch {
    // Ignore storage quota errors
  }
}
