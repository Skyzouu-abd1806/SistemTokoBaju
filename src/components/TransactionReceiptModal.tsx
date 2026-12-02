"use client";

import { useEffect } from "react";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/types";

interface TransactionReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  heading?: string;
  primaryButtonLabel?: string;
}

const CONFETTI_PARTICLES = [
  { top: "16%", left: "63%", rotate: "28deg", color: "#b69148" },
  { top: "24%", left: "24%", rotate: "-32deg", color: "#8e828c" },
  { top: "35%", left: "91%", rotate: "55deg", color: "#a57756" },
  { top: "36%", left: "75%", rotate: "68deg", color: "#b48255" },
  { top: "40%", left: "18%", rotate: "35deg", color: "#b88456" },
  { top: "57%", left: "80%", rotate: "-18deg", color: "#9c8b96" },
  { top: "68%", left: "86%", rotate: "-42deg", color: "#c29c50" },
  { top: "69%", left: "29%", rotate: "-35deg", color: "#c7a356" },
  { top: "82%", left: "8%", rotate: "22deg", color: "#9f7763" },
  { top: "86%", left: "14%", rotate: "-26deg", color: "#9b9778" },
  { top: "20%", left: "97%", rotate: "-20deg", color: "#9c9777" },
] as const;

export function TransactionReceiptModal({
  transaction,
  onClose,
  heading = "Transaksi berhasil",
  primaryButtonLabel = "Tutup",
}: TransactionReceiptModalProps) {
  useEffect(() => {
    if (!transaction) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
      className="receipt-print-overlay fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#211811]/92 p-4 backdrop-blur-[2px]"
    >
      {/* Decorative confetti dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden print:hidden"
      >
        {CONFETTI_PARTICLES.map((particle, index) => (
          <span
            key={index}
            style={{
              top: particle.top,
              left: particle.left,
              backgroundColor: particle.color,
              transform: `rotate(${particle.rotate})`,
            }}
            className="absolute h-2.5 w-3.5 rounded-full opacity-90"
          />
        ))}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="receipt-print-card relative z-10 w-full max-w-[390px] rounded-[22px] bg-[#fdfaf3] px-7 py-7 text-[#231407] shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        {/* Checkmark badge */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#94b8a2] bg-[#e6f0ea]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-7 w-7 text-[#48795b]"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h3
          id="receipt-modal-title"
          className="mt-4 text-center font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-[22px] font-bold tracking-tight text-[#231407]"
        >
          {heading}
        </h3>
        <p className="mt-1 text-center text-xs text-[#8d7d6e]">
          {transaction.invoiceNumber} · {transaction.date}
        </p>

        <p className="mt-3 text-center font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-[30px] font-bold tracking-tight text-[#ba6618] tabular-nums">
          {formatRupiah(transaction.total)}
        </p>

        {/* Item breakdown & payment summary */}
        <div className="mt-4 rounded-xl bg-[#f5ede0] px-4 py-3.5 text-[13px] text-[#3a2a1d]">
          <ul className="space-y-2">
            {transaction.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3"
              >
                <span>
                  {item.productName} ({item.size}) x{item.quantity}
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <hr className="my-3 border-0 border-t border-dashed border-[#d9ccb9]" />

          <div className="flex items-center justify-between">
            <span>Dibayar</span>
            <span className="tabular-nums">
              {formatRupiah(transaction.paid)}
            </span>
          </div>
        </div>

        {/* Change badge */}
        <div className="mt-3 rounded-xl bg-[#e7f0ea] px-4 py-2.5 text-center text-[13px] text-[#356347]">
          Kembalian{" "}
          <span className="font-bold tabular-nums">
            {formatRupiah(transaction.change)}
          </span>
        </div>

        {/* Action buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="cursor-pointer rounded-xl bg-[#efe5d5] py-2.5 text-xs font-bold text-[#3b2b1d] transition hover:bg-[#e6dac6] active:scale-[0.99]"
          >
            Cetak struk
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#f7a84f] to-[#f18832] py-2.5 text-xs font-bold text-[#231407] transition hover:brightness-105 active:scale-[0.99]"
          >
            {primaryButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
