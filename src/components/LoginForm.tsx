"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setErrorMessage("Username dan password wajib diisi.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUsername, password }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        redirectTo?: string;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMessage(data.message ?? "Username atau password salah.");
        return;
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
        Masuk untuk mengelola produk dan penjualan.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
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
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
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
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
          />
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-200"
          >
            {errorMessage}
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2.5 text-sm font-semibold text-[#231407] shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? "Memproses..." : "Masuk"}
          </button>
        </div>
      </form>
    </div>
  );
}
