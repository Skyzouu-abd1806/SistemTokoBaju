import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

const EMAIL_DOMAIN = "tokopakaian.test";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const gagal = () =>
      NextResponse.json(
        { ok: false, message: "Username atau password salah." },
        { status: 401 }
      );

    if (!/^[a-z0-9._-]{1,32}$/.test(username) || !password) {
      return gagal();
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${username}@${EMAIL_DOMAIN}`,
      password,
    });

    if (error || !data.user) {
      return gagal();
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { ok: false, message: "Akun belum memiliki peran." },
        { status: 403 }
      );
    }

    const role = profile.role as "admin" | "kasir";

    const response = NextResponse.json({
      ok: true,
      role,
      redirectTo: role === "admin" ? "/admin" : "/kasir",
    });

    // Sementara dipertahankan agar middleware lama tetap jalan
    response.cookies.set(SESSION_COOKIE_NAME, role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}