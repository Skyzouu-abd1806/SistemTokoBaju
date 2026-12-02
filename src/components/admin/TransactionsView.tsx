"use client";

import { useEffect, useMemo, useState } from "react";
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

  useEffect(() => {
    if (!selectedTransaction) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedTransaction(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTransaction]);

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
      {selectedTransaction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-transaksi-title"
          onClick={() => setSelectedTransaction(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-2xl border border-[#49382a]/80 bg-[#2a1f16] p-6 text-[#faf6f0] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <h3
              id="detail-transaksi-title"
              className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0]"
            >
              {selectedTransaction.invoiceNumber}
            </h3>
            <p className="mt-1.5 text-xs text-[#bfa98e]">
              {selectedTransaction.date} · kasir {selectedTransaction.cashier}
            </p>

            {/* Detail Penjualan & Ringkasan Pembayaran */}
            <div className="mt-5 rounded-xl bg-[#382a1d] px-5 py-4">
              <ul className="space-y-2.5">
                {selectedTransaction.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-4 text-sm text-[#f5efe6]"
                  >
                    <span>
                      {item.productName} ({item.size}, {item.color}) x
                      {item.quantity}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <hr className="my-3.5 border-0 border-t border-dashed border-[#bfa98e]/45" />

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between font-bold text-[#faf6f0]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatRupiah(selectedTransaction.total)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#f5efe6]">
                  <span>Dibayar</span>
                  <span className="tabular-nums">
                    {formatRupiah(selectedTransaction.paid)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#f5efe6]">
                  <span>Kembalian</span>
                  <span className="tabular-nums">
                    {formatRupiah(selectedTransaction.change)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTransaction(null)}
              className="mt-5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] py-3 text-sm font-bold text-[#231407] transition hover:brightness-105 active:scale-[0.99]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
