import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin - Toko Pakaian",
  description: "Panel administrasi Toko Pakaian",
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (session === "kasir") {
    redirect("/kasir");
  }

  if (session !== "admin") {
    redirect("/");
  }

  return <AdminDashboard />;
}
