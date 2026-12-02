"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TransactionsView } from "@/components/admin/TransactionsView";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
} from "@/lib/mock-store-data";
import {
  loadStoredCategories,
  loadStoredProducts,
  loadStoredTransactions,
  saveStoredProducts,
  saveStoredTransactions,
} from "@/lib/store-storage";
import type {
  Category,
  KasirTab,
  Product,
  Transaction,
  TransactionItem,
} from "@/types";
import { KasirSidebar } from "./KasirSidebar";
import {
  KasirTransactionView,
  type CartEntry,
} from "./KasirTransactionView";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatTransactionDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} ${hours}.${minutes}`;
}

function getNextInvoiceNumber(transactions: Transaction[]): string {
  const maxNum = transactions.reduce((max, trx) => {
    const match = trx.invoiceNumber.match(/(\d+)$/);
    const num = match ? Number(match[1]) : 0;
    return Math.max(max, num);
  }, transactions.length);

  return `TRX-${String(maxNum + 1).padStart(4, "0")}`;
}

interface KasirDashboardProps {
  initialTab?: KasirTab;
}

export function KasirDashboard({
  initialTab = "transaksi",
}: KasirDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<KasirTab>(initialTab);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setCategories(loadStoredCategories());
    setProducts(loadStoredProducts());
    setTransactions(loadStoredTransactions());
  }, []);

  const cashierTransactions = useMemo(
    () =>
      transactions.filter(
        (trx) => trx.cashier.trim().toLowerCase() === "kasir"
      ),
    [transactions]
  );

  function handleCheckout(
    items: CartEntry[],
    paidAmount: number
  ):
    | { ok: true; transaction: Transaction }
    | { ok: false; message: string } {
    if (items.length === 0) {
      return { ok: false, message: "Keranjang tidak boleh kosong." };
    }

    const detailItems: TransactionItem[] = [];
    const qtyByProductId = new Map<string, number>();

    for (const entry of items) {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) {
        return { ok: false, message: "Produk tidak ditemukan." };
      }
      if (!Number.isInteger(entry.quantity) || entry.quantity <= 0) {
        return {
          ok: false,
          message: `Jumlah untuk ${product.name} tidak valid.`,
        };
      }
      if (entry.quantity > product.stock) {
        return {
          ok: false,
          message: `Stok ${product.name} tidak mencukupi (sisa ${product.stock}).`,
        };
      }

      qtyByProductId.set(product.id, entry.quantity);
      detailItems.push({
        id: `dtl-${Date.now()}-${product.id}`,
        productCode: product.code ?? "—",
        productName: product.name,
        size: product.size,
        color: product.color,
        quantity: entry.quantity,
        price: product.price,
        subtotal: product.price * entry.quantity,
      });
    }

    const total = detailItems.reduce((sum, item) => sum + item.subtotal, 0);
    if (paidAmount < total) {
      return {
        ok: false,
        message: "Nominal pembayaran kurang dari total transaksi.",
      };
    }

    const newTransaction: Transaction = {
      id: `trx-${Date.now()}`,
      invoiceNumber: getNextInvoiceNumber(transactions),
      date: formatTransactionDate(new Date()),
      cashier: "kasir",
      items: detailItems,
      total,
      paid: paidAmount,
      change: paidAmount - total,
    };

    const nextProducts = products.map((product) => {
      const purchased = qtyByProductId.get(product.id) ?? 0;
      if (purchased === 0) return product;
      return {
        ...product,
        stock: Math.max(0, product.stock - purchased),
      };
    });

    const nextTransactions = [newTransaction, ...transactions];

    setProducts(nextProducts);
    setTransactions(nextTransactions);
    saveStoredProducts(nextProducts);
    saveStoredTransactions(nextTransactions);

    return { ok: true, transaction: newTransaction };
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

  function handleSelectTab(tab: KasirTab) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const targetPath =
        tab === "riwayat" ? "/kasir/riwayat-transaksi" : "/kasir";
      window.history.replaceState(null, "", targetPath);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#211811] text-[#faf6f0] md:flex-row">
      <KasirSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <main className="flex-1 px-6 py-7 sm:px-8 sm:py-8">
        {activeTab === "transaksi" && (
          <KasirTransactionView
            products={products}
            categories={categories}
            onCheckout={handleCheckout}
          />
        )}
        {activeTab === "riwayat" && (
          <TransactionsView
            transactions={cashierTransactions}
            title="Riwayat transaksi"
          />
        )}
      </main>
    </div>
  );
}
