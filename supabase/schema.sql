-- ============================================================================
-- SKEMA DATABASE SUPABASE (PostgreSQL) — SISTEM TOKO PAKAIAN (SKPL-STP)
-- ============================================================================
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query.
-- Semua entitas dan relasi disesuaikan dengan ERD & Kamus Data SKPL-STP:
--   1. users            (id_user, username, password, role)
--   2. kategori         (id_kategori, nama_kategori, deskripsi)
--   3. produk           (id_produk, id_kategori, kode_produk, nama_produk, ukuran, warna, harga, stok, icon_type, image_url)
--   4. penjualan        (id_penjualan, nomor_transaksi, tanggal, id_user, total, bayar, kembalian)
--   5. detail_penjualan (id_detail, id_penjualan, id_produk, jumlah, harga, subtotal)
-- ============================================================================

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS public.users (
  id_user BIGSERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'kasir')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Kategori
CREATE TABLE IF NOT EXISTS public.kategori (
  id_kategori BIGSERIAL PRIMARY KEY,
  nama_kategori VARCHAR(100) NOT NULL UNIQUE,
  deskripsi TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Produk
CREATE TABLE IF NOT EXISTS public.produk (
  id_produk BIGSERIAL PRIMARY KEY,
  id_kategori BIGINT NOT NULL REFERENCES public.kategori (id_kategori)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  kode_produk VARCHAR(30) NOT NULL UNIQUE,
  nama_produk VARCHAR(150) NOT NULL,
  ukuran VARCHAR(30) NOT NULL DEFAULT 'All Size',
  warna VARCHAR(50) NOT NULL DEFAULT 'Netral',
  harga NUMERIC(12, 2) NOT NULL CHECK (harga >= 0),
  stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0),
  icon_type VARCHAR(20) NOT NULL DEFAULT 'shirt'
    CHECK (icon_type IN ('dress', 'shirt', 'tshirt', 'pants', 'jacket', 'hijab')),
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Penjualan
CREATE TABLE IF NOT EXISTS public.penjualan (
  id_penjualan BIGSERIAL PRIMARY KEY,
  nomor_transaksi VARCHAR(30) NOT NULL UNIQUE,
  tanggal TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  id_user BIGINT NOT NULL REFERENCES public.users (id_user)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  bayar NUMERIC(12, 2) NOT NULL CHECK (bayar >= total),
  kembalian NUMERIC(12, 2) NOT NULL CHECK (kembalian >= 0)
);

-- 5. Tabel Detail Penjualan
CREATE TABLE IF NOT EXISTS public.detail_penjualan (
  id_detail BIGSERIAL PRIMARY KEY,
  id_penjualan BIGINT NOT NULL REFERENCES public.penjualan (id_penjualan)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  id_produk BIGINT NOT NULL REFERENCES public.produk (id_produk)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  jumlah INTEGER NOT NULL CHECK (jumlah > 0),
  harga NUMERIC(12, 2) NOT NULL CHECK (harga >= 0),
  subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0)
);

-- Index untuk performa pencarian (SKPL NF-02)
CREATE INDEX IF NOT EXISTS idx_produk_kategori ON public.produk (id_kategori);
CREATE INDEX IF NOT EXISTS idx_produk_kode ON public.produk (kode_produk);
CREATE INDEX IF NOT EXISTS idx_penjualan_user ON public.penjualan (id_user);
CREATE INDEX IF NOT EXISTS idx_penjualan_tanggal ON public.penjualan (tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_detail_penjualan_penjualan ON public.detail_penjualan (id_penjualan);
CREATE INDEX IF NOT EXISTS idx_detail_penjualan_produk ON public.detail_penjualan (id_produk);

-- Aktifkan Row Level Security (akses database dilakukan melalui Backend Next.js dengan Service Role Key)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kategori ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penjualan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detail_penjualan ENABLE ROW LEVEL SECURITY;

-- Berikan izin penuh pada role service_role agar backend Next.js bisa membaca/menulis tabel & sequence
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ============================================================================
-- FUNGSI ATOMIK PROSES TRANSAKSI PENJUALAN (SKPL STP.K-0006 s.d. STP.K-0010, NF-04)
-- Memvalidasi stok, menghitung total & kembalian di server DB, mengurangi stok,
-- dan menyimpan penjualan + detail_penjualan dalam satu transaksi ACID.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.proses_transaksi_penjualan(
  p_id_user BIGINT,
  p_bayar NUMERIC,
  p_items JSONB
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_id_produk BIGINT;
  v_jumlah INTEGER;
  v_produk RECORD;
  v_total NUMERIC(12, 2) := 0;
  v_kembalian NUMERIC(12, 2) := 0;
  v_id_penjualan BIGINT;
  v_next_seq INTEGER;
  v_nomor_transaksi VARCHAR(30);
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang transaksi tidak boleh kosong.';
  END IF;

  IF p_bayar IS NULL OR p_bayar < 0 THEN
    RAISE EXCEPTION 'Nominal pembayaran tidak valid.';
  END IF;

  -- Validasi & kunci baris produk (FOR UPDATE) agar stok konsisten
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_id_produk := (v_item ->> 'id_produk')::BIGINT;
    v_jumlah := (v_item ->> 'jumlah')::INTEGER;

    IF v_id_produk IS NULL OR v_jumlah IS NULL OR v_jumlah <= 0 THEN
      RAISE EXCEPTION 'Produk atau jumlah yang dimasukkan tidak valid.';
    END IF;

    SELECT id_produk, nama_produk, harga, stok
      INTO v_produk
      FROM public.produk
      WHERE id_produk = v_id_produk
      FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produk dengan ID % tidak ditemukan.', v_id_produk;
    END IF;

    IF v_produk.stok < v_jumlah THEN
      RAISE EXCEPTION 'Stok % tidak mencukupi (tersisa %).', v_produk.nama_produk, v_produk.stok;
    END IF;

    v_total := v_total + (v_produk.harga * v_jumlah);
  END LOOP;

  IF p_bayar < v_total THEN
    RAISE EXCEPTION 'Uang dibayar kurang dari total transaksi.';
  END IF;

  v_kembalian := p_bayar - v_total;

  -- Buat nomor transaksi berurutan (TRX-0001, TRX-0002, ...)
  SELECT COALESCE(MAX(id_penjualan), 0) + 1
    INTO v_next_seq
    FROM public.penjualan;

  v_nomor_transaksi := 'TRX-' || LPAD(v_next_seq::TEXT, 4, '0');

  -- Pastikan unik apabila ada nomor transaksi manual yang lebih besar
  WHILE EXISTS (
    SELECT 1 FROM public.penjualan WHERE nomor_transaksi = v_nomor_transaksi
  ) LOOP
    v_next_seq := v_next_seq + 1;
    v_nomor_transaksi := 'TRX-' || LPAD(v_next_seq::TEXT, 4, '0');
  END LOOP;

  INSERT INTO public.penjualan (nomor_transaksi, tanggal, id_user, total, bayar, kembalian)
  VALUES (v_nomor_transaksi, NOW(), p_id_user, v_total, p_bayar, v_kembalian)
  RETURNING id_penjualan INTO v_id_penjualan;

  -- Simpan detail_penjualan & kurangi stok produk
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_id_produk := (v_item ->> 'id_produk')::BIGINT;
    v_jumlah := (v_item ->> 'jumlah')::INTEGER;

    SELECT harga
      INTO v_produk
      FROM public.produk
      WHERE id_produk = v_id_produk;

    INSERT INTO public.detail_penjualan (id_penjualan, id_produk, jumlah, harga, subtotal)
    VALUES (
      v_id_penjualan,
      v_id_produk,
      v_jumlah,
      v_produk.harga,
      v_produk.harga * v_jumlah
    );

    UPDATE public.produk
       SET stok = stok - v_jumlah
     WHERE id_produk = v_id_produk;
  END LOOP;

  RETURN v_id_penjualan;
END;
$$;

GRANT EXECUTE ON FUNCTION public.proses_transaksi_penjualan(BIGINT, NUMERIC, JSONB) TO service_role;

-- ============================================================================
-- DATA AWAL (SEED) SESUAI SKPL LAMPIRAN C & D
-- Akun default:
--   - admin / 12345    (role: admin)
--   - kasir / kasir123 (role: kasir)
-- ============================================================================

INSERT INTO public.users (username, password, role)
VALUES
  (
    'admin',
    'stp_admin_salt_2026:29fde3f631cdc39275d9ff245591868055f5b70572eed426c5fe23275095f1fab7022f816297a3b93f713c5c21cd79b43ea29419dd3f47db4646ae3bdda9862d',
    'admin'
  ),
  (
    'kasir',
    'stp_kasir_salt_2026:23329adcaf8f82cb1231f1ce00a9da2b6e1aaba1258744075a531f912d99f5cd0bae3e6347129adaf47bf641e118cd9aeab95846ee2a2a9e69343f9ebe173c52',
    'kasir'
  )
ON CONFLICT (username) DO NOTHING;

INSERT INTO public.kategori (nama_kategori, deskripsi)
VALUES
  ('Pria', 'Kategori pakaian pria'),
  ('Wanita', 'Kategori pakaian wanita'),
  ('Unisex', 'Kategori pakaian unisex')
ON CONFLICT (nama_kategori) DO NOTHING;

INSERT INTO public.produk (id_kategori, kode_produk, nama_produk, ukuran, warna, harga, stok, icon_type)
VALUES
  ((SELECT id_kategori FROM public.kategori WHERE nama_kategori = 'Pria'), 'P001', 'Kemeja Oxford', 'M', 'Putih', 120000, 15, 'shirt'),
  ((SELECT id_kategori FROM public.kategori WHERE nama_kategori = 'Unisex'), 'P002', 'Kaos Basic', 'L', 'Hitam', 75000, 20, 'tshirt'),
  ((SELECT id_kategori FROM public.kategori WHERE nama_kategori = 'Wanita'), 'P003', 'Hijab Voal', 'All Size', 'Coklat', 65000, 18, 'hijab'),
  ((SELECT id_kategori FROM public.kategori WHERE nama_kategori = 'Pria'), 'P004', 'Celana Jeans', '32', 'Biru', 180000, 10, 'pants'),
  ((SELECT id_kategori FROM public.kategori WHERE nama_kategori = 'Wanita'), 'P005', 'Dress Casual', 'M', 'Maroon', 150000, 8, 'dress')
ON CONFLICT (kode_produk) DO NOTHING;

-- Seed contoh riwayat transaksi awal (TRX-0001 s.d. TRX-0003) jika tabel penjualan masih kosong
DO $$
DECLARE
  v_kasir_id BIGINT;
  v_p001 BIGINT;
  v_p003 BIGINT;
  v_p005 BIGINT;
  v_trx1 BIGINT;
  v_trx2 BIGINT;
  v_trx3 BIGINT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.penjualan) THEN
    SELECT id_user INTO v_kasir_id FROM public.users WHERE username = 'kasir' LIMIT 1;
    SELECT id_produk INTO v_p001 FROM public.produk WHERE kode_produk = 'P001' LIMIT 1;
    SELECT id_produk INTO v_p003 FROM public.produk WHERE kode_produk = 'P003' LIMIT 1;
    SELECT id_produk INTO v_p005 FROM public.produk WHERE kode_produk = 'P005' LIMIT 1;

    IF v_kasir_id IS NOT NULL AND v_p001 IS NOT NULL AND v_p003 IS NOT NULL AND v_p005 IS NOT NULL THEN
      INSERT INTO public.penjualan (nomor_transaksi, tanggal, id_user, total, bayar, kembalian)
      VALUES ('TRX-0001', '2026-11-12 10:15:00+08', v_kasir_id, 150000, 150000, 0)
      RETURNING id_penjualan INTO v_trx1;

      INSERT INTO public.detail_penjualan (id_penjualan, id_produk, jumlah, harga, subtotal)
      VALUES (v_trx1, v_p005, 1, 150000, 150000);

      INSERT INTO public.penjualan (nomor_transaksi, tanggal, id_user, total, bayar, kembalian)
      VALUES ('TRX-0002', '2026-11-13 14:40:00+08', v_kasir_id, 215000, 250000, 35000)
      RETURNING id_penjualan INTO v_trx2;

      INSERT INTO public.detail_penjualan (id_penjualan, id_produk, jumlah, harga, subtotal)
      VALUES
        (v_trx2, v_p003, 1, 65000, 65000),
        (v_trx2, v_p005, 1, 150000, 150000);

      INSERT INTO public.penjualan (nomor_transaksi, tanggal, id_user, total, bayar, kembalian)
      VALUES ('TRX-0003', '2026-11-14 09:30:00+08', v_kasir_id, 240000, 250000, 10000)
      RETURNING id_penjualan INTO v_trx3;

      INSERT INTO public.detail_penjualan (id_penjualan, id_produk, jumlah, harga, subtotal)
      VALUES (v_trx3, v_p001, 2, 120000, 240000);
    END IF;
  END IF;
END $$;
