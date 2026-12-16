import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import {
  mapTransactionRow,
  type DbTransactionRow,
} from "@/lib/supabase-mappers";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

const TRANSACTION_SELECT = `
  id_penjualan,
  nomor_transaksi,
  tanggal,
  total,
  bayar,
  kembalian,
  users ( username ),
  detail_penjualan (
    id_detail,
    jumlah,
    harga,
    subtotal,
    produk (
      kode_produk,
      nama_produk,
      ukuran,
      warna
    )
  )
`;

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SUPABASE_NOT_CONFIGURED",
        message: "Supabase belum dikonfigurasi di .env.local.",
      },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("penjualan")
    .select(TRANSACTION_SELECT)
    .order("tanggal", { ascending: false })
    .order("id_penjualan", { ascending: false });

  // Sesuai SKPL STP.K-0009: kasir hanya melihat riwayat transaksi miliknya
  if (session.role === "kasir") {
    query = query.eq("id_user", session.userId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 }
    );
  }

  const transactions = ((data ?? []) as unknown as DbTransactionRow[]).map(
    mapTransactionRow
  );

  return NextResponse.json({ ok: true, data: transactions });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "kasir") {
    return NextResponse.json(
      {
        ok: false,
        message: "Hanya Kasir yang dapat melakukan transaksi penjualan.",
      },
      { status: 403 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase belum dikonfigurasi di .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      items?: { productId?: string | number; quantity?: number }[];
      paidAmount?: number;
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const paidAmount = Number(body.paidAmount);

    if (rawItems.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Keranjang transaksi tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (Number.isNaN(paidAmount) || paidAmount < 0) {
      return NextResponse.json(
        { ok: false, message: "Nominal pembayaran tidak valid." },
        { status: 400 }
      );
    }

    // Gabungkan item dengan produk sama dan validasi angka
    const mergedMap = new Map<number, number>();
    for (const item of rawItems) {
      const idProduk = Number(item.productId);
      const jumlah = Number(item.quantity);
      if (
        !Number.isInteger(idProduk) ||
        idProduk <= 0 ||
        !Number.isInteger(jumlah) ||
        jumlah <= 0
      ) {
        return NextResponse.json(
          {
            ok: false,
            message: "Produk atau jumlah yang dimasukkan tidak valid.",
          },
          { status: 400 }
        );
      }
      mergedMap.set(idProduk, (mergedMap.get(idProduk) ?? 0) + jumlah);
    }

    const rpcItems = Array.from(mergedMap.entries()).map(
      ([id_produk, jumlah]) => ({
        id_produk,
        jumlah,
      })
    );

    const supabase = getSupabaseServerClient();
    const { data: newTransactionId, error: rpcError } = await supabase.rpc(
      "proses_transaksi_penjualan",
      {
        p_id_user: session.userId,
        p_bayar: Math.round(paidAmount),
        p_items: rpcItems,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { ok: false, message: rpcError.message },
        { status: 400 }
      );
    }

    const { data: createdRow, error: fetchError } = await supabase
      .from("penjualan")
      .select(TRANSACTION_SELECT)
      .eq("id_penjualan", newTransactionId)
      .single();

    if (fetchError || !createdRow) {
      return NextResponse.json(
        {
          ok: false,
          message:
            fetchError?.message ??
            "Transaksi tersimpan, tetapi gagal memuat rincian transaksi.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: mapTransactionRow(createdRow as unknown as DbTransactionRow),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
