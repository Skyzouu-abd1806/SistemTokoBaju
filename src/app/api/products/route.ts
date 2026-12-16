import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import {
  mapProductRow,
  normalizeIconType,
  type DbProductRow,
} from "@/lib/supabase-mappers";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

const PRODUCT_SELECT =
  "id_produk, id_kategori, kode_produk, nama_produk, ukuran, warna, harga, stok, icon_type, image_url, kategori ( nama_kategori )";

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
  const { data, error } = await supabase
    .from("produk")
    .select(PRODUCT_SELECT)
    .order("id_produk", { ascending: true });

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 }
    );
  }

  const products = ((data ?? []) as unknown as DbProductRow[]).map(mapProductRow);
  return NextResponse.json({ ok: true, data: products });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Hanya Administrator yang dapat menambah produk." },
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
      code?: string;
      name?: string;
      category?: string;
      size?: string;
      color?: string;
      price?: number;
      stock?: number;
      iconType?: string;
      imageUrl?: string | null;
    };

    const code = (body.code ?? "").trim().toUpperCase();
    const name = (body.name ?? "").trim();
    const categoryName = (body.category ?? "").trim();
    const size = (body.size ?? "").trim() || "All Size";
    const color = (body.color ?? "").trim() || "Netral";
    const price = Number(body.price);
    const stock = Number(body.stock);

    if (!code || !name) {
      return NextResponse.json(
        { ok: false, message: "Kode dan nama produk wajib diisi." },
        { status: 400 }
      );
    }
    if (Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { ok: false, message: "Harga produk tidak valid." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { ok: false, message: "Stok produk harus berupa bilangan bulat >= 0." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data: catRow, error: catError } = await supabase
      .from("kategori")
      .select("id_kategori")
      .eq("nama_kategori", categoryName)
      .maybeSingle();

    if (catError || !catRow) {
      return NextResponse.json(
        { ok: false, message: `Kategori "${categoryName}" tidak ditemukan.` },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("produk")
      .insert({
        id_kategori: catRow.id_kategori,
        kode_produk: code,
        nama_produk: name,
        ukuran: size,
        warna: color,
        harga: Math.round(price),
        stok: stock,
        icon_type: normalizeIconType(body.iconType),
        image_url: body.imageUrl || null,
      })
      .select(PRODUCT_SELECT)
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { ok: false, message: `Kode produk "${code}" sudah digunakan.` },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { ok: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, data: mapProductRow(data as unknown as DbProductRow) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
