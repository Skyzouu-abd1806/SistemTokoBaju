import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { KasirDashboard } from "@/components/kasir/KasirDashboard";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Riwayat Transaksi - Kasir Toko Pakaian",
  description: "Halaman riwayat transaksi Kasir Toko Pakaian",
};

export default async function KasirTransactionHistoryPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (session === "admin") {
    redirect("/admin");
  }

  if (session !== "kasir") {
    redirect("/");
  }

  return <KasirDashboard initialTab="riwayat" />;
}
