import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const full_name = (body.full_name || "").trim();
    const password = body.password || "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { detail: "Geçerli bir e-posta adresi giriniz." },
        { status: 400 }
      );
    }

    const fastApiRes = await fetch(`${BACKEND_URL}/api/v1/auth/send-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, full_name, password }),
      signal: AbortSignal.timeout(20000),
    });

    const data = await fastApiRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: fastApiRes.status });
  } catch (error) {
    console.error("send-code proxy error:", error);
    return NextResponse.json(
      { detail: "Backend sunucusuna bağlanılamadı veya e-posta gönderimi zaman aşımına uğradı." },
      { status: 503 }
    );
  }
}
