import { NextRequest, NextResponse } from "next/server";
import { MAIL_RELAY_SECRET, sendVerificationMailFromServer } from "@/lib/mailer";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "https://ilankontrol-api.onrender.com";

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
      headers: {
        "Content-Type": "application/json",
        "X-Mail-Relay-Key": MAIL_RELAY_SECRET,
      },
      body: JSON.stringify({ email, full_name, password }),
      signal: AbortSignal.timeout(55000),
    });

    const data = await fastApiRes.json().catch(() => ({}));
    if (!fastApiRes.ok) {
      return NextResponse.json(data, { status: fastApiRes.status });
    }

    // Render Free Tier SMTP portunu engellediyse e-postayı Vercel sunucusundan gerçek Gmail SMTP ile gönder
    if (data.email_sent === false && data.relay_code) {
      const sent = await sendVerificationMailFromServer({
        to: email,
        code: String(data.relay_code),
        fullName: full_name,
        purpose: "E-Posta Doğrulama",
      });
      if (!sent.ok) {
        return NextResponse.json(
          {
            detail:
              "Doğrulama e-postası gönderilemedi. Lütfen sunucu e-posta ayarlarının (SMTP_USER / SMTP_PASS) doğru tanımlandığından emin olun.",
          },
          { status: 502 }
        );
      }
    }

    // Güvenlik: Kodu asla istemciye (tarayıcıya/ekrana) geri döndürme
    return NextResponse.json(
      {
        status: "success",
        message: "6 haneli doğrulama kodu e-posta adresinize gönderildi. Gelen kutunuzu ve Spam klasörünü kontrol edin.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("send-code proxy error:", error);
    return NextResponse.json(
      { detail: "Backend sunucusuna bağlanılamadı veya e-posta gönderimi zaman aşımına uğradı." },
      { status: 503 }
    );
  }
}
