"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductIcon } from "@/components/admin/ProductIcon";
import { formatRupiah } from "@/lib/format";
import type { Category, Product, Transaction } from "@/types";

export interface CartEntry {
  productId: string;
  quantity: number;
}

interface KasirTransactionViewProps {
  products: Product[];
  categories: Category[];
  onCheckout: (
    items: CartEntry[],
    paidAmount: number
  ) => Promise<
    { ok: true; transaction: Transaction } | { ok: false; message: string }
  >;
}

const QUICK_AMOUNTS = [50000, 100000, 250000];

export function KasirTransactionView({
  products,
  categories,
  onCheckout,
}: KasirTransactionViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [paidInput, setPaidInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptTransaction, setReceiptTransaction] =
    useState<Transaction | null>(null);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!keyword) return true;

      return (
        product.name.toLowerCase().includes(keyword) ||
        (product.code ?? "").toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword) ||
        product.color.toLowerCase().includes(keyword)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const product = productMap.get(entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          subtotal: product.price * entry.quantity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [cart, productMap]);

  const totalAmount = useMemo(() => {
    return cartDetails.reduce((sum, item) => sum + item.subtotal, 0);
  }, [cartDetails]);

  const numericPaid = paidInput.trim() === "" ? 0 : Number(paidInput);
  const isPaidValidNumber = !Number.isNaN(numericPaid) && numericPaid >= 0;
  const changeAmount =
    isPaidValidNumber && numericPaid >= totalAmount
      ? numericPaid - totalAmount
      : 0;
  const shortfallAmount =
    isPaidValidNumber && numericPaid < totalAmount
      ? totalAmount - numericPaid
      : 0;

  useEffect(() => {
    if (!receiptTransaction) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setReceiptTransaction(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [receiptTransaction]);

  function getCartQuantity(productId: string): number {
    return cart.find((item) => item.productId === productId)?.quantity ?? 0;
  }

  function handleAddToCart(product: Product) {
    setErrorMessage(null);
    if (product.stock <= 0) {
      setErrorMessage(`Stok ${product.name} sedang habis.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setErrorMessage(
            `Jumlah ${product.name} melebihi stok tersedia (${product.stock}).`
          );
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
  }

  function handleChangeCartQty(productId: string, delta: number) {
    setErrorMessage(null);
    const product = productMap.get(productId);
    if (!product) return;

    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > product.stock) {
            setErrorMessage(
              `Jumlah ${product.name} melebihi stok tersedia (${product.stock}).`
            );
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0);
    });
  }

  function handleRemoveCartItem(productId: string) {
    setErrorMessage(null);
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  function handleClearCart() {
    setCart([]);
    setPaidInput("");
    setErrorMessage(null);
  }

  async function handlePayNow() {
    setErrorMessage(null);

    if (cartDetails.length === 0) {
      setErrorMessage("Pilih minimal satu produk sebelum melakukan pembayaran.");
      return;
    }

    if (!isPaidValidNumber || paidInput.trim() === "") {
      setErrorMessage("Masukkan nominal uang dibayar yang valid.");
      return;
    }

    if (numericPaid < totalAmount) {
      setErrorMessage(
        `Uang dibayar kurang ${formatRupiah(totalAmount - numericPaid)}.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onCheckout(cart, Math.round(numericPaid));
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      setCart([]);
      setPaidInput("");
      setReceiptTransaction(result.transaction);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Transaksi penjualan
      </h2>

      <div className="mt-4 grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_320px]">
        {/* Left column: Search, category filter, and product cards */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau kode produk..."
              aria-label="Cari nama atau kode produk"
              className="flex-1 rounded-lg border border-[#49382a]/80 bg-[#261c14] px-4 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#8c7c6d] outline-none transition focus:border-[#f09b42]"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter kategori produk"
              className="rounded-lg border border-[#49382a]/80 bg-[#261c14] px-4 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42] sm:w-48"
            >
              <option value="all">Semua kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-8 text-center text-sm text-[#a99b8d]">
              Produk tidak ditemukan. Coba ubah kata kunci atau kategori.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {filteredProducts.map((product) => {
                const qtyInCart = getCartQuantity(product.id);
                const isOutOfStock = product.stock <= 0;
                const isMaxInCart = qtyInCart >= product.stock;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-[#49382a]/80 bg-[#2b1f16]"
                  >
                    <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#fbe9cf]">
                      {product.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <>
                          <div
                            aria-hidden="true"
                            className="absolute h-28 w-28 rounded-full bg-white/45"
                          />
                          <ProductIcon
                            type={product.iconType}
                            className="relative z-10 h-28 w-28"
                          />
                        </>
                      )}
                      {qtyInCart > 0 && (
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#231407]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#f7bc59]">
                          {qtyInCart} di keranjang
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <h3 className="text-sm font-bold text-[#faf6f0]">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#a99b8d]">
                        {product.code ?? "—"} · {product.size} · {product.color}
                      </p>
                      <p className="mt-2 text-sm font-bold text-[#f08b3e]">
                        {formatRupiah(product.price)}
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          isOutOfStock ? "text-[#f5c2b8]" : "text-[#a99b8d]"
                        }`}
                      >
                        {isOutOfStock ? "Stok habis" : `Stok ${product.stock}`}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={isOutOfStock || isMaxInCart}
                        className="mt-3 w-full cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-3 py-2.5 text-xs font-bold leading-snug text-[#231407] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {isOutOfStock
                          ? "Stok habis"
                          : isMaxInCart
                            ? "Maksimal stok"
                            : "Tambah ke keranjang"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Keranjang & Pembayaran */}
        <aside className="rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5 xl:sticky xl:top-6">
          <h3 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-lg font-bold text-[#faf6f0]">
            Keranjang
          </h3>

          {cartDetails.length === 0 ? (
            <p className="py-6 text-center text-xs leading-relaxed text-[#a99b8d]">
              Keranjang masih kosong. Pilih produk di sebelah kiri.
            </p>
          ) : (
            <ul className="mt-3 max-h-64 divide-y divide-[#49382a]/50 overflow-y-auto pr-1">
              {cartDetails.map(({ product, quantity, subtotal }) => (
                <li key={product.id} className="py-3 first:pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#faf6f0]">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#a99b8d]">
                        {product.size}, {product.color} ·{" "}
                        {formatRupiah(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCartItem(product.id)}
                      aria-label={`Hapus ${product.name} dari keranjang`}
                      className="cursor-pointer rounded px-1 text-xs text-[#a99b8d] transition hover:text-[#f5c2b8]"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleChangeCartQty(product.id, -1)}
                        aria-label={`Kurangi jumlah ${product.name}`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#4a3b2e] bg-[#211811] text-xs font-semibold text-[#faf6f0] transition hover:border-[#f09b42]"
                      >
                        -
                      </button>
                      <span className="min-w-[24px] text-center text-xs font-semibold text-[#faf6f0] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChangeCartQty(product.id, 1)}
                        disabled={quantity >= product.stock}
                        aria-label={`Tambah jumlah ${product.name}`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#4a3b2e] bg-[#211811] text-xs font-semibold text-[#faf6f0] transition hover:border-[#f09b42] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-[#faf6f0] tabular-nums">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Total & Uang dibayar */}
          <div className="mt-2 border-t border-[#49382a]/60 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#faf6f0]">Total</span>
              <span className="text-base font-bold text-[#faf6f0] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            <div className="mt-3">
              <label
                htmlFor="uang-dibayar"
                className="mb-1.5 block text-xs text-[#bfa98e]"
              >
                Uang dibayar
              </label>
              <input
                id="uang-dibayar"
                type="number"
                min={0}
                value={paidInput}
                onChange={(e) => {
                  setPaidInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="0"
                className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
              />
            </div>

            {/* Quick amount pills */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPaidInput(String(totalAmount));
                  setErrorMessage(null);
                }}
                className="cursor-pointer rounded-md border border-[#4a3b2e] bg-[#3a2a1e] px-2.5 py-1.5 text-[11px] font-semibold text-[#f5efe6] transition hover:border-[#f09b42] hover:bg-[#4a3728]"
              >
                Uang pas
              </button>
              {QUICK_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setPaidInput(String(amount));
                    setErrorMessage(null);
                  }}
                  className="cursor-pointer rounded-md border border-[#4a3b2e] bg-[#3a2a1e] px-2.5 py-1.5 text-[11px] font-semibold text-[#f5efe6] transition hover:border-[#f09b42] hover:bg-[#4a3728]"
                >
                  {formatRupiah(amount)}
                </button>
              ))}
            </div>

            {/* Live Kembalian / Kurang preview */}
            {cartDetails.length > 0 && paidInput.trim() !== "" && isPaidValidNumber && (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#211811]/75 px-3 py-2 text-xs">
                {numericPaid >= totalAmount ? (
                  <>
                    <span className="text-[#bfa98e]">Kembalian</span>
                    <span className="font-bold text-[#f7bc59] tabular-nums">
                      {formatRupiah(changeAmount)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[#f5c2b8]">Kurang</span>
                    <span className="font-bold text-[#f5c2b8] tabular-nums">
                      {formatRupiah(shortfallAmount)}
                    </span>
                  </>
                )}
              </div>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-[#f5c2b8]"
              >
                {errorMessage}
              </p>
            )}

            {/* Bottom actions */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleClearCart}
                className="cursor-pointer rounded-lg border border-[#4a3b2e] bg-[#3a2a1e] py-2.5 text-xs font-semibold text-[#faf6f0] transition hover:bg-[#4a3728]"
              >
                Kosongkan
              </button>
              <button
                type="button"
                onClick={() => void handlePayNow()}
                disabled={isSubmitting}
                className="cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] py-2.5 text-xs font-bold text-[#231407] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Memproses..." : "Bayar sekarang"}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Receipt modal after successful checkout */}
      {receiptTransaction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          onClick={() => setReceiptTransaction(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-2xl border border-[#49382a]/80 bg-[#2a1f16] p-6 text-[#faf6f0] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <h3
              id="receipt-modal-title"
              className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0]"
            >
              {receiptTransaction.invoiceNumber}
            </h3>
            <p className="mt-1.5 text-xs text-[#bfa98e]">
              {receiptTransaction.date} · kasir {receiptTransaction.cashier}
            </p>

            <div className="mt-5 rounded-xl bg-[#382a1d] px-5 py-4">
              <ul className="space-y-2.5">
                {receiptTransaction.items.map((item) => (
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
                    {formatRupiah(receiptTransaction.total)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#f5efe6]">
                  <span>Dibayar</span>
                  <span className="tabular-nums">
                    {formatRupiah(receiptTransaction.paid)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#f5efe6]">
                  <span>Kembalian</span>
                  <span className="tabular-nums">
                    {formatRupiah(receiptTransaction.change)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReceiptTransaction(null)}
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
