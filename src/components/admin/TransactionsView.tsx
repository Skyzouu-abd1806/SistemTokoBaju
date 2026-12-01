import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/types";

interface TransactionsViewProps {
  transactions: Transaction[];
}

export function TransactionsView({ transactions }: TransactionsViewProps) {
  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Riwayat transaksi
      </h2>

      <div className="mt-5 space-y-3">
        {transactions.map((trx) => (
          <div
            key={trx.id}
            className="rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dotted border-[#4a392a]/70 pb-3">
              <div>
                <p className="text-sm font-semibold text-[#faf6f0]">
                  {trx.invoiceNumber}
                </p>
                <p className="text-xs text-[#a99b8d]">
                  {trx.date} • {trx.cashier} • {trx.paymentMethod}
                </p>
              </div>
              <span className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-lg font-bold text-[#faf6f0]">
                {formatRupiah(trx.total)}
              </span>
            </div>

            <ul className="mt-3 space-y-1.5">
              {trx.items.map((item, idx) => (
                <li
                  key={`${trx.id}-${idx}`}
                  className="flex items-center justify-between text-xs text-[#d3c7b8]"
                >
                  <span>
                    {item.quantity}x {item.productName} ({item.variant})
                  </span>
                  <span>{formatRupiah(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
