import { NextRequest, NextResponse } from "next/server";
import { MAIL_RELAY_SECRET, sendVerificationMailFromServer } from "@/lib/mailer";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "https://ilankontrol-api.onrender.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const full_name = (body.full_name || "").trim() || undefined;

    if (!email) {
      return NextResponse.json(
        { detail: "Lütfen kayıtlı e-posta adresinizi girin." },
        { status: 400 }
      );
    }

    const fastApiRes = await fetch(`${BACKEND_URL}/api/v1/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Mail-Relay-Key": MAIL_RELAY_SECRET,
      },
      body: JSON.stringify({ email, full_name }),
      signal: AbortSignal.timeout(55000),
    });

    const data = await fastApiRes.json().catch(() => ({}));
    if (!fastApiRes.ok) {
      return NextResponse.json(data, { status: fastApiRes.status });
    }

    const codeToShow = data.dev_code || data.relay_code || undefined;

    if (data.email_sent === false && codeToShow) {
      await sendVerificationMailFromServer({
        to: email,
        code: String(codeToShow),
        fullName: full_name,
        purpose: "Şifre Sıfırlama",
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        status: "success",
        message: "6 haneli şifre sıfırlama kodu oluşturuldu.",
        dev_code: codeToShow,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password proxy error:", error);
    return NextResponse.json(
      { detail: "Sunucuya bağlanılamadı. Lütfen backend servisinin çalıştığından emin olun." },
      { status: 503 }
    );
  }
}
