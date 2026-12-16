import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Riwayat Transaksi - Admin Toko Pakaian",
  description: "Halaman riwayat transaksi khusus Administrator Toko Pakaian",
};

export default async function AdminTransactionHistoryPage() {
  const session = await getServerSession();

  if (session?.role === "kasir") {
    redirect("/kasir");
  }

  if (!session || session.role !== "admin") {
    redirect("/");
  }

  return <AdminDashboard initialTab="transaksi" />;
}
