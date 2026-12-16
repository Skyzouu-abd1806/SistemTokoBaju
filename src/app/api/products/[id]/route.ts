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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Hanya Administrator yang dapat mengubah produk." },
      { status: 403 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase belum dikonfigurasi di .env.local." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { ok: false, message: "ID produk tidak valid." },
      { status: 400 }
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
      stockDelta?: number;
      iconType?: string;
      imageUrl?: string | null;
    };

    const supabase = getSupabaseServerClient();

    // Mode penyesuaian stok cepat (delta)
    if (typeof body.stockDelta === "number") {
      const { data: current, error: fetchError } = await supabase
        .from("produk")
        .select("stok")
        .eq("id_produk", productId)
        .single();

      if (fetchError || !current) {
        return NextResponse.json(
          { ok: false, message: "Produk tidak ditemukan." },
          { status: 404 }
        );
      }

      const nextStock = Math.max(0, Number(current.stok) + body.stockDelta);
      const { data, error } = await supabase
        .from("produk")
        .update({ stok: nextStock })
        .eq("id_produk", productId)
        .select(PRODUCT_SELECT)
        .single();

      if (error) {
        return NextResponse.json(
          { ok: false, message: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        data: mapProductRow(data as unknown as DbProductRow),
      });
    }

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
        { ok: false, message: "Stok produk tidak valid." },
        { status: 400 }
      );
    }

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
      .update({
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
      .eq("id_produk", productId)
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

    return NextResponse.json({
      ok: true,
      data: mapProductRow(data as unknown as DbProductRow),
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Hanya Administrator yang dapat menghapus produk." },
      { status: 403 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase belum dikonfigurasi di .env.local." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { ok: false, message: "ID produk tidak valid." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("produk")
    .delete()
    .eq("id_produk", productId);

  if (error) {
    if (error.code === "23503") {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Produk tidak dapat dihapus karena sudah tercatat pada riwayat transaksi.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
