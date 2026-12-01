"use client";

import { useState, type FormEvent } from "react";
import { formatRupiah } from "@/lib/format";
import type { Category, Product } from "@/types";
import { ProductIcon } from "./ProductIcon";

interface ProductsViewProps {
  products: Product[];
  categories: Category[];
  onAddProduct: (product: Omit<Product, "id">) => void;
  onUpdateStock: (id: string, delta: number) => void;
  onDeleteProduct: (id: string) => void;
}

export function ProductsView({
  products,
  categories,
  onAddProduct,
  onUpdateStock,
  onDeleteProduct,
}: ProductsViewProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0]?.name ?? "Dress");
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!trimmedName || Number.isNaN(numericPrice) || Number.isNaN(numericStock)) {
      return;
    }

    onAddProduct({
      name: trimmedName,
      category,
      size: size.trim() || "M",
      color: color.trim() || "Netral",
      price: Math.max(0, numericPrice),
      stock: Math.max(0, numericStock),
      iconType: category.toLowerCase().includes("dress")
        ? "dress"
        : category.toLowerCase().includes("celana")
          ? "pants"
          : category.toLowerCase().includes("jaket")
            ? "jacket"
            : category.toLowerCase().includes("kaos")
              ? "tshirt"
              : "shirt",
    });

    setName("");
    setColor("");
    setPrice("");
    setStock("");
  }

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Data produk
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama produk"
          required
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42] lg:col-span-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] outline-none focus:border-[#f09b42]"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder="Ukuran (M/L)"
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
        />
        <input
          type="text"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          placeholder="Warna"
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Harga"
            required
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
          />
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Stok"
            required
            className="w-20 rounded-lg border border-[#4a3b2e] bg-[#211811] px-3 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
          />
        </div>
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2 text-sm font-semibold text-[#231407] transition hover:brightness-105 sm:col-span-2 lg:col-span-6 lg:w-fit"
        >
          Tambah Produk
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5">
        <ul className="divide-y divide-dotted divide-[#4a392a]/70">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f5efe6]">
                  <ProductIcon type={product.iconType} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#faf6f0]">
                    {product.name}
                  </p>
                  <p className="text-xs text-[#a99b8d]">
                    {product.category} • {product.size} / {product.color} •{" "}
                    {formatRupiah(product.price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onUpdateStock(product.id, -1)}
                  className="cursor-pointer rounded-md border border-[#4a3b2e] px-2 py-0.5 text-xs text-[#d3c7b8] hover:border-[#f09b42]"
                >
                  -
                </button>
                <span className="min-w-[54px] text-center text-sm font-semibold text-[#faf6f0]">
                  {product.stock} pcs
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateStock(product.id, 1)}
                  className="cursor-pointer rounded-md border border-[#4a3b2e] px-2 py-0.5 text-xs text-[#d3c7b8] hover:border-[#f09b42]"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(product.id)}
                  className="ml-2 cursor-pointer rounded-md border border-[#4a3b2e] px-2.5 py-1 text-xs text-[#d3c7b8] transition hover:border-red-400/50 hover:text-red-300"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
