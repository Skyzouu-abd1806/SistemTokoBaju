import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KasirDashboard } from "@/components/kasir/KasirDashboard";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Kasir - Toko Pakaian",
  description: "Halaman transaksi penjualan Kasir Toko Pakaian",
};

export default async function KasirPage() {
  const session = await getServerSession();

  if (session?.role === "admin") {
    redirect("/admin");
  }

  if (!session || session.role !== "kasir") {
    redirect("/");
  }

  return <KasirDashboard />;
}
