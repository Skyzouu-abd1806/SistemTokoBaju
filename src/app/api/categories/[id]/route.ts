import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import { mapCategoryRow, type DbCategoryRow } from "@/lib/supabase-mappers";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Hanya Administrator yang dapat mengubah kategori." },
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
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { ok: false, message: "ID kategori tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
    };

    const name = (body.name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { ok: false, message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const updates: { nama_kategori: string; deskripsi?: string } = {
      nama_kategori: name,
    };
    if (typeof body.description === "string") {
      updates.deskripsi = body.description.trim();
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("kategori")
      .update(updates)
      .eq("id_kategori", categoryId)
      .select("id_kategori, nama_kategori, deskripsi")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { ok: false, message: `Kategori "${name}" sudah digunakan.` },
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
      data: mapCategoryRow(data as DbCategoryRow),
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
      {
        ok: false,
        message: "Hanya Administrator yang dapat menghapus kategori.",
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

  const { id } = await context.params;
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { ok: false, message: "ID kategori tidak valid." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("kategori")
    .delete()
    .eq("id_kategori", categoryId);

  if (error) {
    if (error.code === "23503") {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Kategori tidak dapat dihapus karena masih memiliki produk terkait.",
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
