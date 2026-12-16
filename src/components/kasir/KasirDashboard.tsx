"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { TransactionsView } from "@/components/admin/TransactionsView";
import type { Category, KasirTab, Product, Transaction } from "@/types";
import { KasirSidebar } from "./KasirSidebar";
import {
  KasirTransactionView,
  type CartEntry,
} from "./KasirTransactionView";

interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
}

interface KasirDashboardProps {
  initialTab?: KasirTab;
}

export function KasirDashboard({
  initialTab = "transaksi",
}: KasirDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<KasirTab>(initialTab);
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

  async function handleCheckout(
    items: CartEntry[],
    paidAmount: number
  ): Promise<
    | { ok: true; transaction: Transaction }
    | { ok: false; message: string }
  > {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, paidAmount }),
      });

      const json = (await res.json()) as ApiResponse<Transaction>;
      if (!res.ok || !json.ok || !json.data) {
        return {
          ok: false,
          message: json.message ?? "Gagal menyimpan transaksi.",
        };
      }

      // Sinkronkan stok terbaru dan riwayat transaksi dari Supabase
      const [prodRes, trxRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/transactions", { cache: "no-store" }),
      ]);

      const [prodJson, trxJson] = (await Promise.all([
        prodRes.json(),
        trxRes.json(),
      ])) as [ApiResponse<Product[]>, ApiResponse<Transaction[]>];

      if (prodRes.ok && prodJson.ok && prodJson.data) {
        setProducts(prodJson.data);
      }
      if (trxRes.ok && trxJson.ok && trxJson.data) {
        setTransactions(trxJson.data);
      }

      return { ok: true, transaction: json.data };
    } catch {
      return {
        ok: false,
        message: "Terjadi kesalahan saat menghubungi server.",
      };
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
      <KasirSidebar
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
            {activeTab === "transaksi" && (
              <KasirTransactionView
                products={products}
                categories={categories}
                onCheckout={handleCheckout}
              />
            )}
            {activeTab === "riwayat" && (
              <TransactionsView
                transactions={transactions}
                title="Riwayat saya"
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
