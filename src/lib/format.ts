/**
 * Format angka menjadi mata uang Rupiah (IDR), misalnya Rp365.000.
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\s+/g, "");
}
