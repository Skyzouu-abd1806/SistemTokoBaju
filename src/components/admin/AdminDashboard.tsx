"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { AdminTab, Category, Product, Transaction } from "@/types";
import { AdminSidebar } from "./AdminSidebar";
import { CategoriesView } from "./CategoriesView";
import { ProductsView } from "./ProductsView";
import { SummaryView } from "./SummaryView";
import { TransactionsView } from "./TransactionsView";

interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
}

interface AdminDashboardProps {
  initialTab?: AdminTab;
}

export function AdminDashboard({
  initialTab = "ringkasan",
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [catRes, prodRes, trxRes] = await Promise.all([
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/transactions", { cache: "no-store" }),
      ]);

      if (catRes.status === 401 || prodRes.status === 401 || trxRes.status === 401) {
        router.push("/");
        router.refresh();
        return;
      }

      const [catJson, prodJson, trxJson] = (await Promise.all([
        catRes.json(),
        prodRes.json(),
        trxRes.json(),
      ])) as [
        ApiResponse<Category[]>,
        ApiResponse<Product[]>,
        ApiResponse<Transaction[]>,
      ];

      if (!catRes.ok || !catJson.ok) {
        throw new Error(catJson.message ?? "Gagal memuat data kategori.");
      }
      if (!prodRes.ok || !prodJson.ok) {
        throw new Error(prodJson.message ?? "Gagal memuat data produk.");
      }
      if (!trxRes.ok || !trxJson.ok) {
        throw new Error(trxJson.message ?? "Gagal memuat riwayat transaksi.");
      }

      setCategories(catJson.data ?? []);
      setProducts(prodJson.data ?? []);
      setTransactions(trxJson.data ?? []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal memuat data dari server."
      );
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  async function refreshCategoriesAndProducts() {
    const [catRes, prodRes] = await Promise.all([
      fetch("/api/categories", { cache: "no-store" }),
      fetch("/api/products", { cache: "no-store" }),
    ]);

    const [catJson, prodJson] = (await Promise.all([
      catRes.json(),
      prodRes.json(),
    ])) as [ApiResponse<Category[]>, ApiResponse<Product[]>];

    if (catRes.ok && catJson.ok && catJson.data) {
      setCategories(catJson.data);
    }
    if (prodRes.ok && prodJson.ok && prodJson.data) {
      setProducts(prodJson.data);
    }
  }

  async function handleAddCategory(category: Omit<Category, "id">) {
    setErrorMessage(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
      });
      const json = (await res.json()) as ApiResponse<Category>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal menambah kategori.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menambah kategori.");
    }
  }

  async function handleUpdateCategory(id: string, name: string) {
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const json = (await res.json()) as ApiResponse<Category>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal mengubah kategori.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat mengubah kategori.");
    }
  }

  async function handleDeleteCategory(id: string) {
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as ApiResponse<null>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal menghapus kategori.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menghapus kategori.");
    }
  }

  async function handleAddProduct(product: Omit<Product, "id">) {
    setErrorMessage(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      const json = (await res.json()) as ApiResponse<Product>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal menambah produk.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menambah produk.");
    }
  }

  async function handleUpdateProduct(id: string, updated: Omit<Product, "id">) {
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const json = (await res.json()) as ApiResponse<Product>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal mengubah produk.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat mengubah produk.");
    }
  }

  async function handleUpdateStock(id: string, delta: number) {
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockDelta: delta }),
      });
      const json = (await res.json()) as ApiResponse<Product>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal memperbarui stok.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat memperbarui stok.");
    }
  }

  async function handleDeleteProduct(id: string) {
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as ApiResponse<null>;
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message ?? "Gagal menghapus produk.");
        return;
      }
      await refreshCategoriesAndProducts();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menghapus produk.");
    }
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
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-[#f5c2b8]"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="cursor-pointer rounded px-2 py-0.5 text-xs font-semibold text-[#faf6f0] hover:bg-white/10"
            >
              Tutup
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-8 text-center text-sm text-[#bfa98e]">
            Memuat data dari Supabase...
          </div>
        ) : (
          <>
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
          </>
        )}
      </main>
    </div>
  );
}
