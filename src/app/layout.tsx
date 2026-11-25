import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toko Pakaian",
  description: "Masuk untuk mengelola produk dan penjualan Toko Pakaian",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#17110c] text-[#faf6f0] antialiased">
        {children}
      </body>
    </html>
  );
}
