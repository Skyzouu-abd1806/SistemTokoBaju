"use client";

import { useState } from "react";
import type { AdminTab } from "@/types";

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

const MENU_ITEMS: { id: AdminTab; label: string }[] = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "kategori", label: "Kategori" },
  { id: "produk", label: "Data produk" },
  { id: "transaksi", label: "Riwayat transaksi" },
];

export function AdminSidebar({
  activeTab,
  onSelectTab,
  onLogout,
  isLoggingOut,
}: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: AdminTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="flex items-center justify-between bg-[#e88239] px-5 py-3.5 text-white md:hidden">
        <span className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-xl font-bold">
          Toko Pakaian
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-medium text-white"
        >
          {mobileOpen ? "Tutup" : "Menu"}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } w-full flex-col bg-[#e88239] px-4 py-6 text-white md:flex md:min-h-screen md:w-[215px] md:shrink-0`}
      >
        <div className="hidden px-2.5 pb-6 md:block">
          <h1 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-[22px] font-bold leading-tight tracking-tight text-white">
            Toko Pakaian
          </h1>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Menu Admin">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full cursor-pointer rounded-lg px-3.5 py-2.5 text-left text-[13px] transition ${
                  isActive
                    ? "bg-white/35 font-semibold text-white shadow-xs"
                    : "font-medium text-white/95 hover:bg-white/15"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-white/15 pt-4">
          <p className="px-3.5 text-xs font-medium text-white/75">
            Administrator
          </p>
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="mt-1.5 w-full cursor-pointer rounded-lg px-3.5 py-2 text-left text-[13px] font-medium text-white transition hover:bg-white/15 disabled:opacity-60"
          >
            {isLoggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
    </>
  );
}
