import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, type UserRole } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { createSessionToken } from "@/lib/session";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          code: "SUPABASE_NOT_CONFIGURED",
          message:
            "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di file .env.local lalu restart server.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      username?: string;
      password?: string;
      confirmPassword?: string;
      role?: string;
    };

    const username = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";
    const role: UserRole = body.role === "admin" ? "admin" : "kasir";

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, message: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Username harus 3-32 karakter (hanya huruf kecil, angka, titik, underscore, atau tanda hubung).",
        },
        { status: 400 }
      );
    }

    if (password.length < 5) {
      return NextResponse.json(
        { ok: false, message: "Password minimal 5 karakter." },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && confirmPassword !== "" && password !== confirmPassword) {
      return NextResponse.json(
        { ok: false, message: "Konfirmasi password tidak cocok." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();

    // Cek apakah username sudah dipakai
    const { data: existing, error: checkError } = await supabase
      .from("users")
      .select("id_user")
      .eq("username", username)
      .maybeSingle();

    if (checkError) {
      const hint =
        checkError.code === "PGRST205"
          ? " Tabel database belum dibuat. Jalankan isi file supabase/schema.sql di Supabase Dashboard → SQL Editor."
          : "";
      return NextResponse.json(
        {
          ok: false,
          message: `Gagal terhubung ke database Supabase: ${checkError.message}.${hint}`,
        },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { ok: false, message: "Username sudah terdaftar. Silakan gunakan username lain." },
        { status: 409 }
      );
    }

    const hashedPassword = hashPassword(password);

    const { data: created, error: insertError } = await supabase
      .from("users")
      .insert({
        username,
        password: hashedPassword,
        role,
      })
      .select("id_user, username, role")
      .single();

    if (insertError || !created) {
      if (insertError?.code === "23505") {
        return NextResponse.json(
          { ok: false, message: "Username sudah terdaftar. Silakan gunakan username lain." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          message: `Gagal membuat akun: ${insertError?.message ?? "Kesalahan server."}`,
        },
        { status: 500 }
      );
    }

    const assignedRole: UserRole = created.role === "admin" ? "admin" : "kasir";
    const redirectTo = assignedRole === "admin" ? "/admin" : "/kasir";
    const token = createSessionToken({
      userId: Number(created.id_user),
      username: created.username,
      role: assignedRole,
    });

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    const response = NextResponse.json(
      {
        ok: true,
        role: assignedRole,
        username: created.username,
        redirectTo,
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
