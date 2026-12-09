import { createClient } from "@/lib/supabase/server";

export default async function TesKoneksi() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*");

  return (
    <main style={{ padding: 24 }}>
      <h1>Tes Koneksi Supabase</h1>
      {error ? (
        <p style={{ color: "red" }}>Gagal: {error.message}</p>
      ) : (
        <>
          <p style={{ color: "green" }}>
            Terhubung! Jumlah kategori: {data.length}
          </p>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </>
      )}
    </main>
  );
}