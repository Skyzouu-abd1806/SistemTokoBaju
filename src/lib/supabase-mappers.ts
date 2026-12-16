import { formatTransactionDate } from "@/lib/format";
import type { Category, Product, Transaction, TransactionItem } from "@/types";

const VALID_ICON_TYPES = new Set<NonNullable<Product["iconType"]>>([
  "dress",
  "shirt",
  "tshirt",
  "pants",
  "jacket",
  "hijab",
]);

export function normalizeIconType(
  value: string | null | undefined
): NonNullable<Product["iconType"]> {
  if (value && VALID_ICON_TYPES.has(value as NonNullable<Product["iconType"]>)) {
    return value as NonNullable<Product["iconType"]>;
  }
  return "shirt";
}

export interface DbCategoryRow {
  id_kategori: number;
  nama_kategori: string;
  deskripsi: string | null;
}

export interface DbProductRow {
  id_produk: number;
  id_kategori: number;
  kode_produk: string;
  nama_produk: string;
  ukuran: string;
  warna: string;
  harga: number | string;
  stok: number;
  icon_type: string | null;
  image_url: string | null;
  kategori?: { nama_kategori: string } | { nama_kategori: string }[] | null;
}

export interface DbDetailRow {
  id_detail: number;
  jumlah: number;
  harga: number | string;
  subtotal: number | string;
  produk?:
    | {
        kode_produk: string;
        nama_produk: string;
        ukuran: string;
        warna: string;
      }
    | {
        kode_produk: string;
        nama_produk: string;
        ukuran: string;
        warna: string;
      }[]
    | null;
}

export interface DbTransactionRow {
  id_penjualan: number;
  nomor_transaksi: string;
  tanggal: string;
  total: number | string;
  bayar: number | string;
  kembalian: number | string;
  users?: { username: string } | { username: string }[] | null;
  detail_penjualan?: DbDetailRow[] | null;
}

function pickOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function mapCategoryRow(
  row: DbCategoryRow,
  productCount = 0
): Category {
  return {
    id: String(row.id_kategori),
    name: row.nama_kategori,
    description: row.deskripsi ?? "",
    productCount,
  };
}

export function mapProductRow(row: DbProductRow): Product {
  const categoryRel = pickOne(row.kategori);
  return {
    id: String(row.id_produk),
    code: row.kode_produk,
    name: row.nama_produk,
    category: categoryRel?.nama_kategori ?? "Unisex",
    size: row.ukuran,
    color: row.warna,
    price: Number(row.harga),
    stock: Number(row.stok),
    iconType: normalizeIconType(row.icon_type),
    imageUrl: row.image_url ?? undefined,
  };
}

export function mapTransactionRow(row: DbTransactionRow): Transaction {
  const userRel = pickOne(row.users);
  const items: TransactionItem[] = (row.detail_penjualan ?? []).map((detail) => {
    const prodRel = pickOne(detail.produk);
    return {
      id: String(detail.id_detail),
      productCode: prodRel?.kode_produk ?? "—",
      productName: prodRel?.nama_produk ?? "Produk",
      size: prodRel?.ukuran ?? "-",
      color: prodRel?.warna ?? "-",
      quantity: Number(detail.jumlah),
      price: Number(detail.harga),
      subtotal: Number(detail.subtotal),
    };
  });

  return {
    id: String(row.id_penjualan),
    invoiceNumber: row.nomor_transaksi,
    date: formatTransactionDate(row.tanggal),
    cashier: userRel?.username ?? "kasir",
    items,
    total: Number(row.total),
    paid: Number(row.bayar),
    change: Number(row.kembalian),
  };
}
