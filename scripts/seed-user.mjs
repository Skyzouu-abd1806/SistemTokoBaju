import { randomBytes, scryptSync } from "crypto";
import { existsSync, readFileSync } from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

async function main() {
  loadEnvLocal();

  const [, , rawUsername, rawPassword, rawRole = "kasir"] = process.argv;
  const username = (rawUsername ?? "").trim().toLowerCase();
  const password = rawPassword ?? "";
  const role = rawRole.trim().toLowerCase();

  if (!username || !password || !["admin", "kasir"].includes(role)) {
    console.error(
      "Pemakaian: npm run seed:user -- <username> <password> <admin|kasir>"
    );
    console.error("Contoh:    npm run seed:user -- kasir2 rahasia123 kasir");
    process.exit(1);
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !supabaseUrl ||
    !supabaseKey ||
    supabaseUrl.includes("YOUR_PROJECT_ID") ||
    supabaseKey.includes("YOUR_SUPABASE_")
  ) {
    console.error(
      "Error: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local masih placeholder. Ganti dengan Project URL & API Key asli dari Supabase Dashboard (Project Settings -> API)."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const passwordHash = hashPassword(password);

  const { data, error } = await supabase
    .from("users")
    .upsert(
      { username, password: passwordHash, role },
      { onConflict: "username" }
    )
    .select("id_user, username, role")
    .single();

  if (error) {
    console.error("Gagal menyimpan akun:", error.message);
    process.exit(1);
  }

  console.log(
    `Akun berhasil di-seed: id_user=${data.id_user}, username=${data.username}, role=${data.role}`
  );
}

main();
