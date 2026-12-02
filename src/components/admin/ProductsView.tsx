"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { Category, Product } from "@/types";
import { ProductIcon } from "./ProductIcon";

interface ProductsViewProps {
  products: Product[];
  categories: Category[];
  onAddProduct: (product: Omit<Product, "id">) => void;
  onUpdateProduct: (id: string, product: Omit<Product, "id">) => void;
  onUpdateStock?: (id: string, delta: number) => void;
  onDeleteProduct: (id: string) => void;
}

const ICON_OPTIONS: { value: NonNullable<Product["iconType"]>; label: string }[] = [
  { value: "shirt", label: "Kemeja" },
  { value: "tshirt", label: "Kaos" },
  { value: "hijab", label: "Hijab" },
  { value: "pants", label: "Celana" },
  { value: "dress", label: "Dress" },
  { value: "jacket", label: "Jaket" },
];

function formatPriceSimple(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

function getNextCode(products: Product[]): string {
  const maxNum = products.reduce((max, item) => {
    const match = item.code?.match(/\d+/);
    const num = match ? Number(match[0]) : 0;
    return Math.max(max, num);
  }, products.length);
  return `P${String(maxNum + 1).padStart(3, "0")}`;
}

export function ProductsView({
  products,
  categories,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}: ProductsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0]?.name ?? "Pria");
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [iconType, setIconType] = useState<NonNullable<Product["iconType"]>>("shirt");
  const [formError, setFormError] = useState("");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.code ?? "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  function openAddModal() {
    setEditingProductId(null);
    setCode(getNextCode(products));
    setName("");
    setCategory(categories[0]?.name ?? "Pria");
    setSize("M");
    setColor("");
    setPrice("");
    setStock("");
    setIconType("shirt");
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProductId(product.id);
    setCode(product.code ?? "");
    setName(product.name);
    setCategory(product.category);
    setSize(product.size);
    setColor(product.color);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setIconType(product.iconType ?? "shirt");
    setFormError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingProductId(null);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim() || getNextCode(products);
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!trimmedName) {
      setFormError("Nama produk wajib diisi.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0 || price === "") {
      setFormError("Harga produk harus berupa angka valid.");
      return;
    }
    if (Number.isNaN(numericStock) || numericStock < 0 || stock === "") {
      setFormError("Stok produk harus berupa angka valid.");
      return;
    }

    const payload: Omit<Product, "id"> = {
      code: trimmedCode,
      name: trimmedName,
      category: category || "Unisex",
      size: size.trim() || "All Size",
      color: color.trim() || "Netral",
      price: Math.max(0, Math.round(numericPrice)),
      stock: Math.max(0, Math.round(numericStock)),
      iconType,
    };

    if (editingProductId) {
      onUpdateProduct(editingProductId, payload);
    } else {
      onAddProduct(payload);
    }

    closeModal();
  }

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Data produk
      </h2>

      {/* Search & Add Bar */}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-4 sm:flex-row sm:items-center">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau kode..."
          aria-label="Cari nama atau kode produk"
          className="flex-1 rounded-lg border border-[#4a3b2e] bg-[#211811] px-4 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
        />
        <button
          type="button"
          onClick={openAddModal}
          className="cursor-pointer whitespace-nowrap rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-5 py-2.5 text-sm font-semibold text-[#231407] transition hover:brightness-105 active:scale-[0.99]"
        >
          Tambah produk
        </button>
      </div>

      {/* Product Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[#49382a]/80 bg-[#2b1f16] px-5 py-2">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#4a392a]/70 text-xs font-medium text-[#a99b8d]">
                <th className="py-3.5 pr-4 font-medium">Foto</th>
                <th className="py-3.5 pr-4 font-medium">Produk</th>
                <th className="py-3.5 pr-4 font-medium">Kategori</th>
                <th className="py-3.5 pr-4 font-medium">Harga</th>
                <th className="py-3.5 pr-4 font-medium">Stok</th>
                <th className="py-3.5 text-right font-medium">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4a392a]/50">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 text-center text-sm text-[#a99b8d]"
                  >
                    {searchQuery.trim()
                      ? "Produk yang dicari tidak ditemukan."
                      : "Belum ada data produk. Klik Tambah produk untuk menambahkan."}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="align-middle">
                    <td className="py-3.5 pr-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f5efe6]">
                        <ProductIcon type={product.iconType} />
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="text-sm font-semibold text-[#faf6f0]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#a99b8d]">
                        {product.code ?? "—"} · {product.size} · {product.color}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-sm text-[#faf6f0]">
                      {product.category}
                    </td>
                    <td className="py-3.5 pr-4 text-sm text-[#faf6f0]">
                      {formatPriceSimple(product.price)}
                    </td>
                    <td className="py-3.5 pr-4 text-sm text-[#faf6f0]">
                      {product.stock}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="cursor-pointer rounded-md border border-[#4a3b2e] bg-[#3a2a1e] px-3.5 py-1.5 text-xs font-medium text-[#e8dfd5] transition hover:bg-[#4a3728]"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          className="cursor-pointer rounded-md bg-[#f5c2b8] px-3.5 py-1.5 text-xs font-semibold text-[#3b1812] transition hover:brightness-95"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#49382a] bg-[#2b1f16] p-6 shadow-2xl">
            <h3
              id="product-modal-title"
              className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-xl font-bold text-[#faf6f0]"
            >
              {editingProductId ? "Ubah data produk" : "Tambah produk baru"}
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Kode
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="P006"
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Nama produk
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Kemeja Linen"
                    autoFocus
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Ukuran
                  </label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="M / L / All Size"
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Warna
                  </label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Putih"
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="120000"
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Stok
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="15"
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a99b8d]">
                    Ikon Foto
                  </label>
                  <select
                    value={iconType}
                    onChange={(e) =>
                      setIconType(
                        e.target.value as NonNullable<Product["iconType"]>
                      )
                    }
                    className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && (
                <p className="text-xs text-[#f5c2b8]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-lg border border-[#4a3b2e] bg-[#3a2a1e] px-4 py-2 text-xs font-medium text-[#e8dfd5] transition hover:bg-[#4a3728]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2 text-xs font-semibold text-[#231407] transition hover:brightness-105"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
