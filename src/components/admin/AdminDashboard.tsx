"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
} from "@/lib/mock-store-data";
import type { AdminTab, Category, Product, Transaction } from "@/types";
import { AdminSidebar } from "./AdminSidebar";
import { CategoriesView } from "./CategoriesView";
import { ProductsView } from "./ProductsView";
import { SummaryView } from "./SummaryView";
import { TransactionsView } from "./TransactionsView";

const STORAGE_KEYS = {
  categories: "toko_pakaian_categories",
  products: "toko_pakaian_products",
  transactions: "toko_pakaian_transactions",
};

interface AdminDashboardProps {
  initialTab?: AdminTab;
}

export function AdminDashboard({
  initialTab = "ringkasan",
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [transactions, setTransactions] = useState<Transaction[]>(
    INITIAL_TRANSACTIONS
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    try {
      const savedCategories = localStorage.getItem(STORAGE_KEYS.categories);
      const savedProducts = localStorage.getItem(STORAGE_KEYS.products);
      const savedTransactions = localStorage.getItem(STORAGE_KEYS.transactions);
      if (savedCategories) {
        setCategories(JSON.parse(savedCategories) as Category[]);
      }
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts) as Product[]);
      }
      if (savedTransactions) {
        const parsed = JSON.parse(savedTransactions) as Transaction[];
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (trx) =>
              typeof trx.paid === "number" &&
              typeof trx.change === "number" &&
              Array.isArray(trx.items)
          )
        ) {
          setTransactions(parsed);
        }
      }
    } catch {
      // Ignore invalid localStorage state and keep defaults
    }
  }, []);

  function updateCategories(next: Category[]) {
    setCategories(next);
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(next));
  }

  function updateProducts(next: Product[]) {
    setProducts(next);
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(next));
  }

  function handleAddCategory(category: Omit<Category, "id">) {
    updateCategories([
      ...categories,
      { ...category, id: `cat-${Date.now()}` },
    ]);
  }

  function handleUpdateCategory(id: string, name: string) {
    const existing = categories.find((cat) => cat.id === id);
    updateCategories(
      categories.map((cat) => (cat.id === id ? { ...cat, name } : cat))
    );
    if (existing && existing.name !== name) {
      updateProducts(
        products.map((prod) =>
          prod.category === existing.name ? { ...prod, category: name } : prod
        )
      );
    }
  }

  function handleDeleteCategory(id: string) {
    updateCategories(categories.filter((cat) => cat.id !== id));
  }

  function handleAddProduct(product: Omit<Product, "id">) {
    updateProducts([...products, { ...product, id: `prod-${Date.now()}` }]);
  }

  function handleUpdateProduct(id: string, updated: Omit<Product, "id">) {
    updateProducts(
      products.map((prod) => (prod.id === id ? { ...updated, id } : prod))
    );
  }

  function handleUpdateStock(id: string, delta: number) {
    updateProducts(
      products.map((prod) =>
        prod.id === id
          ? { ...prod, stock: Math.max(0, prod.stock + delta) }
          : prod
      )
    );
  }

  function handleDeleteProduct(id: string) {
    updateProducts(products.filter((prod) => prod.id !== id));
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#211811] text-[#faf6f0] md:flex-row">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <main className="flex-1 px-6 py-7 sm:px-8 sm:py-8">
        {activeTab === "ringkasan" && (
          <SummaryView products={products} transactions={transactions} />
        )}
        {activeTab === "kategori" && (
          <CategoriesView
            categories={categories}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )}
        {activeTab === "produk" && (
          <ProductsView
            products={products}
            categories={categories}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onUpdateStock={handleUpdateStock}
            onDeleteProduct={handleDeleteProduct}
          />
        )}
        {activeTab === "transaksi" && (
          <TransactionsView transactions={transactions} />
        )}
      </main>
    </div>
  );
}
