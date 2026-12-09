import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Category, Product, Transaction } from "@/types";

type Db = SupabaseClient<Database>;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Makassar",
});

function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso)).replace(",", "");
}

export async function fetchCategories(db: Db): Promise<Category[]> {
  const { data, error } = await db
    .from("categories")
    .select("id, name, description, products(count)")
    .order("id");

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const counts = row.products as unknown as { count: number }[] | null;
    return {
      id: String(row.id),
      name: row.name,
      description: row.description ?? "",
      productCount: counts?.[0]?.count ?? 0,
    };
  });
}

export async function fetchProducts(db: Db): Promise<Product[]> {
  const { data, error } = await db
    .from("products")
    .select(
      "id, name, base_price, icon_type, image_url, categories(name), product_variants(id, sku, size, color, price, stock)"
    )
    .order("id");

  if (error) throw new Error(error.message);

  const result: Product[] = [];

  for (const row of data ?? []) {
    const category = row.categories as unknown as { name: string } | null;
    const variants = (row.product_variants ?? []) as {
      id: number;
      sku: string;
      size: string;
      color: string;
      price: number | null;
      stock: number;
    }[];

    for (const v of variants) {
      result.push({
        id: String(v.id),
        code: v.sku,
        name: row.name,
        category: category?.name ?? "",
        size: v.size,
        color: v.color,
        price: Number(v.price ?? row.base_price),
        stock: v.stock,
        iconType: row.icon_type as Product["iconType"],
        imageUrl: row.image_url ?? undefined,
      });
    }
  }

  return result;
}

export async function fetchTransactions(db: Db): Promise<Transaction[]> {
  const { data, error } = await db
    .from("orders")
    .select(
      "id, order_number, created_at, cashier_name, total_amount, order_items(id, quantity, unit_price, subtotal, product_variants(sku, size, color, products(name))), payments(amount)"
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const items = (row.order_items ?? []) as unknown as {
      id: number;
      quantity: number;
      unit_price: number;
      subtotal: number | null;
      product_variants: {
        sku: string;
        size: string;
        color: string;
        products: { name: string } | null;
      } | null;
    }[];

    const payments = (row.payments ?? []) as { amount: number }[];
    const total = Number(row.total_amount);
    const paid = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      id: String(row.id),
      invoiceNumber: row.order_number,
      date: formatDate(row.created_at),
      cashier: row.cashier_name ?? "-",
      items: items.map((it) => ({
        id: String(it.id),
        productCode: it.product_variants?.sku ?? "",
        productName: it.product_variants?.products?.name ?? "",
        size: it.product_variants?.size ?? "",
        color: it.product_variants?.color ?? "",
        quantity: it.quantity,
        price: Number(it.unit_price),
        subtotal: Number(it.subtotal ?? it.quantity * it.unit_price),
      })),
      total,
      paid,
      change: Math.max(paid - total, 0),
    };
  });
}