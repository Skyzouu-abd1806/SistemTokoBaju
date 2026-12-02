import { NextResponse } from "next/server";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  KASIR_PASSWORD,
  KASIR_USERNAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const response = NextResponse.json({
        ok: true,
        role: "admin",
        redirectTo: "/admin",
      });

      response.cookies.set(SESSION_COOKIE_NAME, "admin", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,
      });

      return response;
    }

    if (username === KASIR_USERNAME && password === KASIR_PASSWORD) {
      const response = NextResponse.json({
        ok: true,
        role: "kasir",
        redirectTo: "/kasir",
      });

      response.cookies.set(SESSION_COOKIE_NAME, "kasir", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,
      });

      return response;
    }

    return NextResponse.json(
      { ok: false, message: "Username atau password salah." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
