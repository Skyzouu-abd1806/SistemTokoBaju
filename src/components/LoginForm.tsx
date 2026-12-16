"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { UserRole } from "@/lib/auth";

type AuthMode = "login" | "register";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("kasir");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim().toLowerCase();
    if (!trimmedUsername || !password) {
      setErrorMessage("Username dan password wajib diisi.");
      return;
    }

    if (mode === "register") {
      if (!/^[a-z0-9._-]{3,32}$/.test(trimmedUsername)) {
        setErrorMessage(
          "Username harus 3-32 karakter (huruf kecil, angka, titik, underscore, atau tanda hubung)."
        );
        return;
      }
      if (password.length < 5) {
        setErrorMessage("Password minimal 5 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi password tidak cocok.");
        return;
      }
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { username: trimmedUsername, password }
          : {
              username: trimmedUsername,
              password,
              confirmPassword,
              role,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        redirectTo?: string;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMessage(
          data.message ??
            (mode === "login"
              ? "Username atau password salah."
              : "Gagal membuat akun.")
        );
        return;
      }

      if (mode === "register") {
        setSuccessMessage("Akun berhasil dibuat! Mengalihkan...");
      }

      router.push(data.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menghubungi server.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[390px] rounded-[20px] border border-white/[0.06] bg-[#2a1f16]/90 px-7 py-8 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-8 sm:py-9">
      <h1 className="font-[Georgia,Cambria,'Times_New_Roman',Times,serif] text-[28px] font-bold leading-tight tracking-tight text-[#faf6f0]">
        Toko Pakaian
      </h1>
      <p className="mt-2 text-[13px] text-[#b7aa9b]">
        {mode === "login"
          ? "Masuk untuk mengelola produk dan penjualan."
          : "Buat akun baru untuk mengakses sistem toko."}
      </p>

      {/* Tab Masuk / Buat akun */}
      <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-[#4a3b2e]/80 bg-[#211811]/70 p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold transition ${
            mode === "login"
              ? "bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] text-[#231407]"
              : "text-[#b7aa9b] hover:text-[#faf6f0]"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold transition ${
            mode === "register"
              ? "bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] text-[#231407]"
              : "text-[#b7aa9b] hover:text-[#faf6f0]"
          }`}
        >
          Buat akun
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <label
            htmlFor="username"
            className="mb-1.5 block text-xs font-medium text-[#d3c7b8]"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={mode === "register" ? "Contoh: budi_kasir" : ""}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-[#d3c7b8]"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            placeholder={mode === "register" ? "Minimal 5 karakter" : ""}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
          />
        </div>

        {mode === "register" && (
          <>
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-medium text-[#d3c7b8]"
              >
                Konfirmasi Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#7c6d5f] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
              />
            </div>

            <div>
              <label
                htmlFor="role"
                className="mb-1.5 block text-xs font-medium text-[#d3c7b8]"
              >
                Peran Akun
              </label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
              >
                <option value="kasir">Kasir</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-200"
          >
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p
            role="status"
            className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200"
          >
            {successMessage}
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2.5 text-sm font-semibold text-[#231407] shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk"
                : "Buat akun & Masuk"}
          </button>
        </div>
      </form>
    </div>
  );
}
