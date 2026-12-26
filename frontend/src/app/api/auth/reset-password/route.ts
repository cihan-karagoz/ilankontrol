import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "https://ilankontrol-api.onrender.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const code = (body.code || "").trim();
    const new_password = body.new_password || "";

    if (!email || !code || !new_password) {
      return NextResponse.json(
        { detail: "E-posta, doğrulama kodu ve yeni şifre alanları zorunludur." },
        { status: 400 }
      );
    }

    const fastApiRes = await fetch(`${BACKEND_URL}/api/v1/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, new_password }),
      signal: AbortSignal.timeout(55000),
    });

    const data = await fastApiRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: fastApiRes.status });
  } catch (error) {
    console.error("Reset password proxy error:", error);
    return NextResponse.json(
      { detail: "Sunucuya bağlanılamadı. Lütfen backend servisinin çalıştığından emin olun." },
      { status: 503 }
    );
  }
}
