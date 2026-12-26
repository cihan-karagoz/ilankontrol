import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "https://ilankontrol-api.onrender.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { detail: "E-posta adresi ve şifre zorunludur." },
        { status: 400 }
      );
    }

    const fastApiRes = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(55000),
    });

    const data = await fastApiRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: fastApiRes.status });
  } catch (error) {
    console.error("Login proxy error:", error);
    return NextResponse.json(
      { detail: "Backend sunucusuna bağlanılamadı. Lütfen FastAPI servisinin çalıştığından emin olun." },
      { status: 503 }
    );
  }
}
