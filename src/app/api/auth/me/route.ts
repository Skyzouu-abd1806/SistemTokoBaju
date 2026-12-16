import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Belum login." },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, user: session });
}
