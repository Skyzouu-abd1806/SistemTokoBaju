import { formatRupiah } from "@/lib/format";
import type { Product, Transaction } from "@/types";
import { ProductIcon } from "./ProductIcon";

interface SummaryViewProps {
  products: Product[];
  transactions: Transaction[];
}

const LOW_STOCK_THRESHOLD = 10;

export function SummaryView({ products, transactions }: SummaryViewProps) {
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, item) => sum + item.stock, 0);
  const totalTransactions = transactions.length;
  const totalRevenue = transactions.reduce((sum, trx) => sum + trx.total, 0);
  const lowStockProducts = products.filter(
    (item) => item.stock <= LOW_STOCK_THRESHOLD
  );

  const stats = [
    { label: "Jenis produk", value: String(totalProducts) },
    { label: "Total stok", value: String(totalStock) },
    { label: "Transaksi", value: String(totalTransactions) },
    {
      label: "Pendapatan",
      value: formatRupiah(totalRevenue),
    },
  ];

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Ringkasan toko
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#49382a]/80 bg-[#2b1f16] px-5 py-4"
          >
            <p className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold text-[#faf6f0]">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[#a99b8d]">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-5 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5">
        <h3 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-base font-bold text-[#faf6f0]">
          Stok menipis
        </h3>

        {lowStockProducts.length === 0 ? (
          <p className="mt-4 text-xs text-[#a99b8d]">
            Semua stok produk masih aman.
          </p>
        ) : (
          <ul className="mt-3">
            {lowStockProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-4 border-b border-dotted border-[#4a392a]/70 py-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#fbe9cf]">
                    {product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductIcon type={product.iconType} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#faf6f0]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#a99b8d]">
                      {product.size} / {product.color}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#faf6f0]">
                  {product.stock} pcs
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
