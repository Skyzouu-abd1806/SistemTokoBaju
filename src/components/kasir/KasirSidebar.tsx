"use client";

import { useState } from "react";
import type { KasirTab } from "@/types";

interface KasirSidebarProps {
  activeTab: KasirTab;
  onSelectTab: (tab: KasirTab) => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

const MENU_ITEMS: { id: KasirTab; label: string }[] = [
  { id: "transaksi", label: "Transaksi" },
  { id: "riwayat", label: "Riwayat saya" },
];

export function KasirSidebar({
  activeTab,
  onSelectTab,
  onLogout,
  isLoggingOut,
}: KasirSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: KasirTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="flex items-center justify-between bg-[#f6ca63] px-5 py-3.5 text-[#231407] md:hidden">
        <span className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-xl font-bold">
          Toko Pakaian
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg bg-[#231407]/10 px-3 py-1.5 text-xs font-semibold text-[#231407]"
        >
          {mobileOpen ? "Tutup" : "Menu"}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } w-full flex-col bg-[#f6ca63] px-4 py-6 text-[#231407] md:flex md:min-h-screen md:w-[215px] md:shrink-0`}
      >
        <div className="hidden px-2.5 pb-6 md:block">
          <h1 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-[22px] font-bold leading-tight tracking-tight text-[#231407]">
            Toko Pakaian
          </h1>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Menu Kasir">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full cursor-pointer rounded-lg px-3.5 py-2.5 text-left text-[13px] transition ${
                  isActive
                    ? "bg-white/40 font-semibold text-[#231407] shadow-xs"
                    : "font-semibold text-[#231407]/90 hover:bg-white/25"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-[#231407]/10 pt-4 md:mt-auto">
          <p className="px-3.5 text-xs font-medium text-[#5a4219]">
            Kasir Toko
          </p>
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="mt-1.5 w-full cursor-pointer rounded-lg px-3.5 py-2 text-left text-[13px] font-semibold text-[#231407] transition hover:bg-white/25 disabled:opacity-60"
          >
            {isLoggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
    </>
  );
}
