"use client";

import { useState, type FormEvent } from "react";
import type { Category } from "@/types";

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (category: Omit<Category, "id">) => void;
  onDeleteCategory: (id: string) => void;
}

export function CategoriesView({
  categories,
  onAddCategory,
  onDeleteCategory,
}: CategoriesViewProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    onAddCategory({
      name: trimmed,
      description: description.trim() || "Kategori produk pakaian",
    });
    setName("");
    setDescription("");
  }

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Kategori
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5 sm:grid-cols-[1fr_1.5fr_auto]"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori (mis. Tunik)"
          required
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3.5 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi singkat"
          className="rounded-lg border border-[#4a3b2e] bg-[#211811] px-3.5 py-2 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none focus:border-[#f09b42]"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2 text-sm font-semibold text-[#231407] transition hover:brightness-105"
        >
          Tambah
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-5">
        <ul className="divide-y divide-dotted divide-[#4a392a]/70">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
            >
              <div>
                <p className="text-sm font-semibold text-[#faf6f0]">
                  {category.name}
                </p>
                <p className="text-xs text-[#a99b8d]">{category.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteCategory(category.id)}
                className="cursor-pointer rounded-md border border-[#4a3b2e] px-2.5 py-1 text-xs text-[#d3c7b8] transition hover:border-red-400/50 hover:text-red-300"
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
