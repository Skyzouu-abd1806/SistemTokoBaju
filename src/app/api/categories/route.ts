import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import { mapCategoryRow, type DbCategoryRow } from "@/lib/supabase-mappers";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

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
  const [catRes, prodRes] = await Promise.all([
    supabase
      .from("kategori")
      .select("id_kategori, nama_kategori, deskripsi")
      .order("id_kategori", { ascending: true }),
    supabase.from("produk").select("id_kategori"),
  ]);

  if (catRes.error) {
    return NextResponse.json(
      { ok: false, message: catRes.error.message },
      { status: 500 }
    );
  }

  const countByCategoryId = new Map<number, number>();
  for (const prod of prodRes.data ?? []) {
    const id = Number(prod.id_kategori);
    countByCategoryId.set(id, (countByCategoryId.get(id) ?? 0) + 1);
  }

  const categories = ((catRes.data ?? []) as DbCategoryRow[]).map((row) =>
    mapCategoryRow(row, countByCategoryId.get(Number(row.id_kategori)) ?? 0)
  );

  return NextResponse.json({ ok: true, data: categories });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Hanya Administrator yang dapat menambah kategori." },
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
      name?: string;
      description?: string;
    };

    const name = (body.name ?? "").trim();
    const description = (body.description ?? "").trim() || "Kategori produk pakaian";

    if (!name) {
      return NextResponse.json(
        { ok: false, message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("kategori")
      .insert({ nama_kategori: name, deskripsi: description })
      .select("id_kategori, nama_kategori, deskripsi")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { ok: false, message: `Kategori "${name}" sudah ada.` },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { ok: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, data: mapCategoryRow(data as DbCategoryRow, 0) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
