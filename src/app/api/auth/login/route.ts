import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, type UserRole } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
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
    };

    const username = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, message: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data: user, error } = await supabase
      .from("users")
      .select("id_user, username, password, role")
      .eq("username", username)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          message: `Gagal terhubung ke database Supabase: ${error.message}`,
        },
        { status: 500 }
      );
    }

    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json(
        { ok: false, message: "Username atau password salah." },
        { status: 401 }
      );
    }

    const role: UserRole = user.role === "admin" ? "admin" : "kasir";
    const redirectTo = role === "admin" ? "/admin" : "/kasir";
    const token = createSessionToken({
      userId: Number(user.id_user),
      username: user.username,
      role,
    });

    const response = NextResponse.json({
      ok: true,
      role,
      username: user.username,
      redirectTo,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
    } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
