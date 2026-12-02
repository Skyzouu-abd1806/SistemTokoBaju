"use client";

import { useState, type FormEvent } from "react";
import type { Category } from "@/types";

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (category: Omit<Category, "id">) => void;
  onUpdateCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
}

export function CategoriesView({
  categories,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategoriesViewProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Nama kategori tidak boleh kosong.");
      return;
    }

    const exists = categories.some(
      (cat) => cat.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setError("Kategori dengan nama tersebut sudah ada.");
      return;
    }

    onAddCategory({
      name: trimmed,
      description: `Kategori pakaian ${trimmed.toLowerCase()}`,
      productCount: 0,
    });
    setName("");
    setError("");
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setEditingName(category.name);
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName("");
  }

  function saveEdit(id: string) {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setError("Nama kategori tidak boleh kosong.");
      return;
    }

    const exists = categories.some(
      (cat) => cat.id !== id && cat.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setError("Kategori dengan nama tersebut sudah ada.");
      return;
    }

    onUpdateCategory(id, trimmed);
    setEditingId(null);
    setEditingName("");
    setError("");
  }

  return (
    <div>
      <h2 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-2xl font-bold tracking-tight text-[#faf6f0] sm:text-[26px]">
        Kategori pakaian
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mt-5 rounded-xl border border-[#49382a]/80 bg-[#2b1f16] p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="Nama kategori baru"
            aria-label="Nama kategori baru"
            className="flex-1 rounded-lg border border-[#4a3b2e] bg-[#211811] px-4 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42]"
          />
          <button
            type="submit"
            className="cursor-pointer whitespace-nowrap rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-5 py-2.5 text-sm font-semibold text-[#231407] transition hover:brightness-105 active:scale-[0.99]"
          >
            Tambah kategori
          </button>
        </div>
        {error && (
          <p className="mt-2 text-xs text-[#f5c2b8]" role="alert">
            {error}
          </p>
        )}
      </form>

      <div className="mt-5 overflow-hidden rounded-xl border border-[#49382a]/80 bg-[#2b1f16] px-5 py-2">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#4a392a]/70 text-xs font-medium text-[#a99b8d]">
                <th className="py-3.5 pr-4 font-medium">Kategori</th>
                <th className="py-3.5 pr-4 font-medium">Jumlah produk</th>
                <th className="py-3.5 text-right font-medium">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4a392a]/50">
              {categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-6 text-center text-sm text-[#a99b8d]"
                  >
                    Belum ada kategori pakaian. Silakan tambah kategori baru.
                  </td>
                </tr>
              ) : (
                categories.map((category) => {
                  const isEditing = editingId === category.id;
                  return (
                    <tr key={category.id} className="align-middle">
                      <td className="py-4 pr-4 text-sm text-[#faf6f0]">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                saveEdit(category.id);
                              } else if (e.key === "Escape") {
                                cancelEdit();
                              }
                            }}
                            autoFocus
                            aria-label={`Ubah nama kategori ${category.name}`}
                            className="w-full max-w-xs rounded-md border border-[#f09b42] bg-[#211811] px-3 py-1.5 text-sm text-[#faf6f0] outline-none"
                          />
                        ) : (
                          <span>{category.name}</span>
                        )}
                      </td>
                      <td className="py-4 pr-4 text-sm text-[#faf6f0]">
                        {category.productCount ?? 0}
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => saveEdit(category.id)}
                                className="cursor-pointer rounded-md bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-3.5 py-1.5 text-xs font-semibold text-[#231407] transition hover:brightness-105"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="cursor-pointer rounded-md border border-[#4a3b2e] bg-[#3a2a1e] px-3.5 py-1.5 text-xs font-medium text-[#e8dfd5] transition hover:bg-[#4a3728]"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(category)}
                                className="cursor-pointer rounded-md border border-[#4a3b2e] bg-[#3a2a1e] px-3.5 py-1.5 text-xs font-medium text-[#e8dfd5] transition hover:bg-[#4a3728]"
                              >
                                Ubah
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteCategory(category.id)}
                                className="cursor-pointer rounded-md bg-[#f5c2b8] px-3.5 py-1.5 text-xs font-semibold text-[#3b1812] transition hover:brightness-95"
                              >
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
