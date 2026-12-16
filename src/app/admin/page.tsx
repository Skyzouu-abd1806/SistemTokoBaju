import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin - Toko Pakaian",
  description: "Panel administrasi Toko Pakaian",
};

export default async function AdminPage() {
  const session = await getServerSession();

  if (session?.role === "kasir") {
    redirect("/kasir");
  }

  if (!session || session.role !== "admin") {
    redirect("/");
  }

  return <AdminDashboard />;
}
