"use client";

import { useMemo, useState } from "react";
import { TransactionReceiptModal } from "@/components/TransactionReceiptModal";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/types";

interface TransactionsViewProps {
  transactions: Transaction[];
  title?: string;
}

export function TransactionsView({
  transactions,
  title = "Riwayat transaksi",
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return transactions;

    return transactions.filter((trx) => {
      const matchesHeader =
        trx.invoiceNumber.toLowerCase().includes(keyword) ||
        trx.date.toLowerCase().includes(keyword) ||
        trx.cashier.toLowerCase().includes(keyword);

      const matchesItem = trx.items.some(
        (item) =>
          item.productCode.toLowerCase().includes(keyword) ||
          item.productName.toLowerCase().includes(keyword)
      );

      return matchesHeader || matchesItem;
    });
  }, [transactions, searchQuery]);

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        {title}
      </h2>

      {/* Search bar matching reference layout */}
      <div className="relative mt-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nomor transaksi..."
          aria-label="Cari nomor transaksi"
          className="w-full rounded-lg border border-[#49382a]/80 bg-[#261c14] px-4 py-2.5 pr-10 text-sm text-[#faf6f0] placeholder:text-[#8c7c6d] outline-none transition focus:border-[#e88239]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded px-1.5 py-0.5 text-xs text-[#a99b8d] transition hover:text-[#faf6f0]"
          >
            ✕
          </button>
        )}
      </div>

      {/* Transaction History Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#49382a]/80 bg-[#2b1f16]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#49382a]/60 text-xs font-medium text-[#bfa98e]">
                <th scope="col" className="px-5 py-4 font-medium">
                  No.
                </th>
                <th scope="col" className="px-5 py-4 font-medium">
                  Tanggal
                </th>
                <th scope="col" className="px-5 py-4 font-medium">
                  Kasir
                </th>
                <th scope="col" className="px-5 py-4 font-medium">
                  Total
                </th>
                <th scope="col" className="px-5 py-4 text-right font-medium">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#49382a]/45">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-[#a99b8d]"
                  >
                    {searchQuery.trim()
                      ? `Transaksi dengan kata kunci "${searchQuery.trim()}" tidak ditemukan.`
                      : "Belum ada riwayat transaksi yang tersimpan."}
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx) => (
                  <tr
                    key={trx.id}
                    className="transition hover:bg-[#33251a]/70"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#faf6f0]">
                      {trx.invoiceNumber}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-[#e6dcd0]">
                      {trx.date}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-[#e6dcd0]">
                      {trx.cashier}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#faf6f0]">
                      {formatRupiah(trx.total)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(trx)}
                        className="cursor-pointer rounded-lg border border-[#523f2e]/70 bg-[#3d2d20] px-4 py-2 text-xs font-semibold text-[#faf6f0] transition hover:border-[#e88239]/60 hover:bg-[#4b3727]"
                      >
                        Lihat detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      <TransactionReceiptModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        heading="Detail transaksi"
        primaryButtonLabel="Tutup"
      />
    </div>
  );
}
