import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  fetchCategories,
  fetchProducts,
  fetchTransactions,
} from "@/lib/store-data";

export async function getAdminPageData() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "kasir") redirect("/kasir");
  if (profile?.role !== "admin") redirect("/");

  const [initialCategories, initialProducts, initialTransactions] =
    await Promise.all([
      fetchCategories(supabase),
      fetchProducts(supabase),
      fetchTransactions(supabase),
    ]);

  return { initialCategories, initialProducts, initialTransactions };
}