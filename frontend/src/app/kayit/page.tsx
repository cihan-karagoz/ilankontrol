'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { AuthService } from "@/services/auth.service";

export default function KayitPage() {
  const router = useRouter();

  // Adım kontrolü: 1 = Bilgi Formu, 2 = 6 Haneli E-posta Kodu Doğrulama
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Doğrulama Kodu State
  const [verificationCode, setVerificationCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // UI Durumları
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Şifre Gücü Hesaplama
  const getPasswordStrength = () => {
    if (!password) return { label: "", color: "" };
    if (password.length < 6) return { label: "Zayıf", color: "text-red-400 bg-red-500/20" };
    if (password.length < 10) return { label: "Orta", color: "text-amber-400 bg-amber-500/20" };
    return { label: "Güçlü", color: "text-emerald-400 bg-emerald-500/20" };
  };

  const strength = getPasswordStrength();

  // Geri sayım sayacı (Adım 2)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [step, countdown]);

  // ADIM 1: Bilgileri Kontrol Et ve E-postaya Kod Gönder
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!acceptTerms) {
      setError("Lütfen kullanım koşullarını kabul edin.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Şifreler birbiriyle eşleşmiyor. Lütfen tekrar kontrol edin.");
      return;
    }

    if (password.length < 6) {
      setError("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await AuthService.sendVerificationCode({
        email: email.trim(),
        full_name: name.trim(),
        password: password
      });

      if (res.dev_code) {
        setDevCode(res.dev_code);
      }
      setSuccessMessage("6 haneli onay kodu e-posta adresinize gönderildi.");
      setStep(2);
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || "Doğrulama kodu gönderilirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  // Kodu Tekrar Gönder
  const handleResendCode = async () => {
    if (!canResend || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const res = await AuthService.sendVerificationCode({
        email: email.trim(),
        full_name: name.trim(),
        password: password
      });
      if (res.dev_code) {
        setDevCode(res.dev_code);
      }
      setSuccessMessage("Yeni doğrulama kodu gönderildi.");
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || "Kod tekrar gönderilemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  // ADIM 2: Kodu Onayla ve Kaydı Tamamla
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const codeToVerify = verificationCode.trim();
    if (codeToVerify.length !== 6) {
      setError("Lütfen 6 haneli doğrulama kodunu eksiksiz giriniz.");
      return;
    }

    setIsLoading(true);
    try {
      await AuthService.verifyCodeAndRegister({
        email: email.trim(),
        code: codeToVerify,
        full_name: name.trim()
      });

      setSuccessMessage("Hesabınız başarıyla doğrulandı ve açıldı! Yönlendiriliyorsunuz...");
      setTimeout(() => {
        router.push("/panel");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Kod doğrulanamadı. Lütfen kontrol edip tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative">
      <div className="absolute top-6 left-6 z-50">
        <Link
          href="/"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-all backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>
      </div>

      <div className="w-full max-w-md p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl relative overflow-hidden">
        {/* Adım Göstergesi */}
        <div className="flex items-center justify-between mb-6 px-1">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                step === 1 ? "bg-emerald-500 text-black" : "bg-emerald-950 text-emerald-400 border border-emerald-500/40"
              }`}
            >
              {step === 2 ? <CheckCircle2 className="w-4 h-4" /> : "1"}
            </div>
            <span className="text-xs font-medium text-zinc-300">Hesap Bilgileri</span>
          </div>

          <div className="h-0.5 flex-1 mx-3 bg-zinc-800" />

          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                step === 2 ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/30" : "bg-zinc-900 text-zinc-500 border border-zinc-800"
              }`}
            >
              2
            </div>
            <span className={`text-xs font-medium ${step === 2 ? "text-emerald-400" : "text-zinc-500"}`}>
              E-Posta Onayı
            </span>
          </div>
        </div>

        {/* Başlık Alanı */}
        <div className="text-center space-y-2 mb-6">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            {step === 1 ? (
              <ShieldCheck className="w-6 h-6 text-black stroke-[2.5]" />
            ) : (
              <KeyRound className="w-6 h-6 text-black stroke-[2.5]" />
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {step === 1 ? "Yeni Hesap Oluştur" : "E-Posta Doğrulama"}
          </h1>
          <p className="text-xs text-zinc-400">
            {step === 1
              ? "İlanKontrol ile şüpheli iş ilanlarına karşı güvende kalın"
              : `${email} adresine gönderilen 6 haneli güvenlik kodunu giriniz.`}
          </p>
        </div>

        {/* Hata ve Başarı Bildirimleri */}
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ADIM 1: BİLGİ GİRİŞİ */}
        {step === 1 && (
          <form onSubmit={handleSendCode} className="space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Ad Soyad</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Ahmet Yılmaz"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">E-posta Adresi</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ahmet@ornek.com"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-zinc-400">Şifre</label>
                {strength.label && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${strength.color}`}>
                    {strength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Şifre Tekrarı</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Şifrenizi tekrar girin"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
              />
              <span className="text-zinc-400 text-[11px] leading-tight">
                Kullanım koşullarını ve veri işleme politikasını kabul ediyorum.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer mt-4 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Kod Gönderiliyor...</span>
                </>
              ) : (
                <>
                  <span>Doğrulama Kodu Gönder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ADIM 2: 6 HANELİ E-POSTA KODU ONAYI */}
        {step === 2 && (
          <form onSubmit={handleVerifyCode} className="space-y-4 text-xs">
            {/* Geliştirici / Test Kodu Otomatik Doldurma Butonu */}
            {devCode && (
              <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span className="text-[11px] text-zinc-300">
                    Oluşturulan Kod: <strong className="text-cyan-400 tracking-wider font-mono">{devCode}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVerificationCode(devCode)}
                  className="px-2 py-1 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-bold hover:bg-cyan-500/30 transition-colors"
                >
                  Otomatik Doldur
                </button>
              </div>
            )}

            <div>
              <label className="block text-zinc-400 mb-1.5 text-center">
                6 Haneli Doğrulama Kodunu Girin
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="••••••"
                  className="w-full p-3.5 text-center text-2xl font-mono tracking-[10px] rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500 transition-colors placeholder:tracking-normal placeholder:font-sans"
                />
              </div>
            </div>

            {/* Yeniden Gönder ve Geri Dön Seçenekleri */}
            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError("");
                }}
                className="text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                Bilgileri Değiştir
              </button>

              <button
                type="button"
                disabled={!canResend || isLoading}
                onClick={handleResendCode}
                className={`flex items-center gap-1 font-semibold ${
                  canResend
                    ? "text-emerald-400 hover:underline cursor-pointer"
                    : "text-zinc-600 cursor-not-allowed"
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                {canResend ? "Tekrar Gönder" : `Tekrar Gönder (${countdown}s)`}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || verificationCode.length !== 6}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer mt-4 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Doğrulanıyor...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Kodu Onayla ve Hesabı Aç</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Alt Bilgilendirme */}
        <div className="mt-6 pt-4 border-t border-zinc-900 text-center text-xs text-zinc-500">
          Zaten bir hesabınız var mı?{" "}
          <Link href="/giris" className="text-emerald-400 hover:underline font-semibold">
            Giriş Yap
          </Link>
        </div>
      </div>
    </div>
  );
}
