import nodemailer from "nodemailer";

export const MAIL_RELAY_SECRET =
  process.env.MAIL_RELAY_SECRET || "ilankontrol_relay_2026";

export async function sendVerificationMailFromServer(params: {
  to: string;
  code: string;
  fullName?: string;
  purpose: string;
}): Promise<{ ok: boolean; error?: string }> {
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "").trim();
  const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const smtpPort = Number((process.env.SMTP_PORT || "465").trim()) || 465;

  if (!smtpUser || !smtpPass) {
    return {
      ok: false,
      error: "SMTP_USER / SMTP_PASS ortam değişkenleri tanımlı değil.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 15000,
  });

  const safeName = params.fullName?.trim() || "Değerli Kullanıcımız";
  const subject = `İlanKontrol - ${params.purpose} Kodunuz: ${params.code}`;
  const text = `Merhaba ${safeName},\n\nİlanKontrol ${params.purpose} kodunuz: ${params.code}\nBu kod 10 dakika boyunca geçerlidir.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #059669; margin: 0;">İlanKontrol</h2>
        <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Güvenli İş İlanı Analiz Platformu</p>
      </div>
      <p style="color: #1e293b; font-size: 16px;">Merhaba <strong>${safeName}</strong>,</p>
      <p style="color: #475569; font-size: 15px; line-height: 1.5;">${params.purpose} işleminizi tamamlamak için aşağıdaki tek kullanımlık 6 haneli güvenlik kodunu kullanın:</p>
      <div style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #047857; background: #ecfdf5; padding: 18px; text-align: center; border-radius: 8px; margin: 24px 0; border: 1px dashed #10b981;">
        ${params.code}
      </div>
      <p style="color: #64748b; font-size: 13px;">Bu kodu güvenliğiniz için kimseyle paylaşmayın. Kod 10 dakika boyunca geçerlidir.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center;">Eğer bu işlemi siz başlatmadıysanız bu e-postayı dikkate almayınız.</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"İlanKontrol" <${smtpUser}>`,
      to: params.to,
      subject,
      text,
      html,
    });
    return { ok: true };
  } catch (err: any) {
    console.error("[VERCEL MAILER ERROR]", err);
    return { ok: false, error: err?.message || "SMTP gönderim hatası" };
  }
}
