"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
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

const ICON_OPTIONS: {
  value: NonNullable<Product["iconType"]>;
  label: string;
}[] = [
  { value: "shirt", label: "kemeja" },
  { value: "tshirt", label: "kaos" },
  { value: "hijab", label: "hijab" },
  { value: "pants", label: "celana" },
  { value: "dress", label: "dress" },
  { value: "jacket", label: "jaket" },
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

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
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
  const [iconType, setIconType] =
    useState<NonNullable<Product["iconType"]>>("shirt");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  useEffect(() => {
    if (!modalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen]);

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
    setImageUrl(undefined);
    setFormError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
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
    setImageUrl(product.imageUrl);
    setFormError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingProductId(null);
    setFormError("");
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("File yang dipilih harus berupa gambar.");
      return;
    }

    try {
      const resized = await resizeImageFile(file);
      setImageUrl(resized);
      setFormError("");
    } catch {
      setFormError("Gagal memuat gambar. Coba file lain.");
    }
  }

  function handleUseIllustration() {
    setImageUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
      imageUrl,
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

      {/* Add / Edit Modal matching reference design */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-[490px] overflow-y-auto rounded-2xl border border-[#49382a]/80 bg-[#2a1f16] p-6 text-[#faf6f0] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <h3
              id="product-modal-title"
              className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0]"
            >
              {editingProductId ? "Ubah produk" : "Tambah produk"}
            </h3>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Foto produk preview + file picker + Pakai ilustrasi */}
              <div className="flex items-start gap-4">
                <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#fbe9cf]">
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={name || "Foto produk"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute h-20 w-20 rounded-full bg-white/40"
                      />
                      <ProductIcon
                        type={iconType}
                        className="relative z-10 h-20 w-20"
                      />
                    </>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="product-photo-input"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Foto produk
                  </label>
                  <input
                    id="product-photo-input"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full cursor-pointer rounded-xl border border-[#4a3b2e] bg-[#211811] px-2.5 py-2 text-xs text-[#e6dcd0] outline-none transition file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-[#6e6b68] file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-[#7d7975] focus:border-[#f09b42]"
                  />
                  <button
                    type="button"
                    onClick={handleUseIllustration}
                    className="mt-2.5 cursor-pointer rounded-lg border border-[#4a3b2e]/80 bg-[#3a2a1e] px-4 py-2 text-xs font-semibold text-[#faf6f0] transition hover:bg-[#4a3728]"
                  >
                    Pakai ilustrasi
                  </button>
                </div>
              </div>

              {/* Row 1: Kode & Nama produk */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-code"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Kode
                  </label>
                  <input
                    id="product-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="P001"
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-name"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Nama produk
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Kemeja Oxford"
                    autoFocus
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
              </div>

              {/* Row 2: Kategori & Jenis (untuk ilustrasi) */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-category"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Kategori
                  </label>
                  <select
                    id="product-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="product-icon-type"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Jenis (untuk ilustrasi)
                  </label>
                  <select
                    id="product-icon-type"
                    value={iconType}
                    onChange={(e) =>
                      setIconType(
                        e.target.value as NonNullable<Product["iconType"]>
                      )
                    }
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42]"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Ukuran & Warna */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-size"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Ukuran
                  </label>
                  <input
                    id="product-size"
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="M"
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-color"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Warna
                  </label>
                  <input
                    id="product-color"
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Putih"
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
              </div>

              {/* Row 4: Harga (Rp) & Stok */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-price"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Harga (Rp)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="120000"
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-stock"
                    className="mb-1.5 block text-xs text-[#bfa98e]"
                  >
                    Stok
                  </label>
                  <input
                    id="product-stock"
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="15"
                    className="w-full rounded-xl border border-[#4a3b2e] bg-[#211811] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs text-[#f5c2b8]" role="alert">
                  {formError}
                </p>
              )}

              {/* Bottom full-width 2-button row: Batal & Simpan produk */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-xl border border-[#4a3b2e] bg-[#3a2a1e] py-3 text-sm font-bold text-[#faf6f0] transition hover:bg-[#4a3728]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] py-3 text-sm font-bold text-[#231407] transition hover:brightness-105 active:scale-[0.99]"
                >
                  Simpan produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
