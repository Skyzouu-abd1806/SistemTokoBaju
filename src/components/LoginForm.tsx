"use client";

import { useState, type FormEvent } from "react";

export function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setMessage({
        type: "error",
        text: "Username dan password wajib diisi.",
      });
      return;
    }

    setMessage({
      type: "info",
      text: `Mencoba masuk sebagai "${trimmedUsername}". Hubungkan form ini ke API autentikasi untuk melanjutkan.`,
    });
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
              if (message) setMessage(null);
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
              if (message) setMessage(null);
            }}
            className="w-full rounded-lg border border-[#4a3b2e] bg-[#32261c]/85 px-3.5 py-2.5 text-sm text-[#faf6f0] outline-none transition focus:border-[#f09b42] focus:ring-2 focus:ring-[#f09b42]/25"
          />
        </div>

        {message && (
          <p
            role="status"
            className={`rounded-lg px-3 py-2 text-xs ${
              message.type === "error"
                ? "border border-red-400/25 bg-red-500/10 text-red-200"
                : "border border-[#f09b42]/30 bg-[#f09b42]/10 text-[#f8d7b0]"
            }`}
          >
            {message.text}
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-gradient-to-r from-[#f7bc59] via-[#f49a40] to-[#ec7d36] px-4 py-2.5 text-sm font-semibold text-[#231407] shadow-sm transition hover:brightness-105 active:scale-[0.99]"
          >
            Masuk
          </button>
        </div>
      </form>
    </div>
  );
}
