'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeClosed,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { AuthService } from "@/services/auth.service";

export default function SifremiUnuttumPage() {
  // 1: E-posta gir -> 2: 6 haneli kodu doğrula -> 3: Yeni şifreyi 2 defa gir -> 4: Başarı
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Adım 1
  const [email, setEmail] = useState("");

  // Adım 2
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Adım 3
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Durumlar
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const getPasswordStrength = () => {
    if (!newPassword) return { label: "", color: "" };
    if (newPassword.length < 6) return { label: "Zayıf", color: "text-red-400 bg-red-500/20" };
    if (newPassword.length < 10) return { label: "Orta", color: "text-amber-400 bg-amber-500/20" };
    return { label: "Güçlü", color: "text-emerald-400 bg-emerald-500/20" };
  };
  const strength = getPasswordStrength();

  // Adım 2 geri sayım sayacı
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [step, countdown]);

  // ADIM 1: E-posta adresine 6 haneli doğrulama kodu gönder
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!email.trim()) {
      setError("Lütfen kayıtlı e-posta adresinizi girin.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await AuthService.requestPasswordReset(email.trim());
      setDevCode(res.dev_code || null);
      setInfoMessage(res.message);
      setCode("");
      setStep(2);
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || "Doğrulama kodu gönderilemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  // Kodu tekrar gönder
  const handleResend = async () => {
    if (!canResend || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const res = await AuthService.requestPasswordReset(email.trim());
      setDevCode(res.dev_code || null);
      setInfoMessage("Yeni 6 haneli doğrulama kodu oluşturuldu.");
      setCode("");
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || "Kod tekrar gönderilemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  // ADIM 2: Sadece 6 haneli kodu doğrula -> doğruysa Adım 3'e geç
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (code.trim().length !== 6) {
      setError("Lütfen e-posta adresinize gönderilen 6 haneli kodu eksiksiz girin.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await AuthService.verifyResetCode(email.trim(), code.trim());
      setInfoMessage(res.message);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Doğrulama kodu hatalı.");
    } finally {
      setIsLoading(false);
    }
  };

  // ADIM 3: Yeni şifreyi iki defa al ve veritabanında güncelle
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (newPassword.length < 6) {
      setError("Yeni şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Girdiğiniz şifreler birbiriyle eşleşmiyor. Lütfen kontrol edin.");
      return;
    }

    setIsLoading(true);
    try {
      await AuthService.resetPassword(email.trim(), code.trim(), newPassword);
      // Eğer tarayıcıda 4 deneme kilidi kayıtlıysa onu da temizle
      if (typeof window !== "undefined") {
        localStorage.removeItem("ilankontrol_login_lock");
      }
      setStep(4);
    } catch (err: any) {
      setError(err.message || "Şifre güncellenemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/30 via-zinc-950 to-black pointer-events-none" />

      <div className="absolute top-6 left-6 z-50">
        <Link
          href="/giris"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-all backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Girişe Dön</span>
        </Link>
      </div>

      <div className="w-full max-w-md p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl relative z-10">
        {/* 3 Adımlı İlerleme Göstergesi */}
        {step !== 4 && (
          <div className="flex items-center justify-between mb-6 px-1">
            {[
              { num: 1, label: "E-Posta" },
              { num: 2, label: "Kod Onayı" },
              { num: 3, label: "Yeni Şifre" },
            ].map((item, idx) => (
              <React.Fragment key={item.num}>
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                      step === item.num
                        ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/30"
                        : step > item.num
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-500/40"
                        : "bg-zinc-900 text-zinc-500 border border-zinc-800"
                    }`}
                  >
                    {step > item.num ? <CheckCircle2 className="w-3.5 h-3.5" /> : item.num}
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      step === item.num
                        ? "text-emerald-400"
                        : step > item.num
                        ? "text-zinc-300"
                        : "text-zinc-500"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div
                    className={`h-0.5 flex-1 mx-2 transition-colors ${
                      step > item.num ? "bg-emerald-500/50" : "bg-zinc-800"
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Başlık */}
        <div className="text-center space-y-2 mb-6">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            {step === 2 ? (
              <KeyRound className="w-6 h-6 text-black stroke-[2.5]" />
            ) : step === 3 ? (
              <Lock className="w-6 h-6 text-black stroke-[2.5]" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-black stroke-[2.5]" />
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {step === 1
              ? "Şifremi Unuttum"
              : step === 2
              ? "Doğrulama Kodu"
              : step === 3
              ? "Yeni Şifre Belirle"
              : "Şifreniz Güncellendi"}
          </h1>
          <p className="text-xs text-zinc-400">
            {step === 1
              ? "Kayıtlı e-posta adresinizi girin, size 6 haneli doğrulama kodu gönderelim"
              : step === 2
              ? `${email} adresine gönderilen 6 haneli kodu girip doğrulayın`
              : step === 3
              ? `${email} hesabı için yeni şifrenizi iki defa girip onaylayın`
              : "Veritabanındaki şifreniz başarıyla yenilendi"}
          </p>
        </div>

        {/* Hata & Bilgi Kutuları */}
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (step === 2 || step === 3) && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* ADIM 1: E-POSTA ADRESİ */}
        {step === 1 && (
          <form onSubmit={handleSendCode} className="space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Kayıtlı E-posta Adresi</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@ilankontrol.com"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Doğrulama Kodu Gönderiliyor...</span>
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

        {/* ADIM 2: SADECE 6 HANELİ DOĞRULAMA KODUNU GİR & DOĞRULA */}
        {step === 2 && (
          <form onSubmit={handleVerifyCode} className="space-y-4 text-xs">
            {devCode && (
              <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span className="text-[11px] text-zinc-300">
                    Oluşturulan Kod:{" "}
                    <strong className="text-cyan-400 tracking-wider font-mono">{devCode}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCode(devCode)}
                  className="px-2 py-1 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-bold hover:bg-cyan-500/30 transition-colors cursor-pointer"
                >
                  Otomatik Doldur
                </button>
              </div>
            )}

            <div>
              <label className="block text-zinc-400 mb-1.5 text-center">
                6 Haneli Doğrulama Kodunu Girin
              </label>
              <input
                type="text"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="••••••"
                className="w-full p-3.5 text-center text-2xl font-mono tracking-[10px] rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500 transition-colors placeholder:tracking-normal placeholder:font-sans"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError("");
                  setInfoMessage("");
                }}
                className="text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                E-postayı Değiştir
              </button>

              <button
                type="button"
                disabled={!canResend || isLoading}
                onClick={handleResend}
                className={`flex items-center gap-1 font-semibold ${
                  canResend
                    ? "text-emerald-400 hover:underline cursor-pointer"
                    : "text-zinc-600 cursor-not-allowed"
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                {canResend ? "Kodu Tekrar Gönder" : `Tekrar Gönder (${countdown}s)`}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Kod Doğrulanıyor...</span>
                </>
              ) : (
                <>
                  <span>Kodu Doğrula ve Devam Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ADIM 3: YENİ ŞİFRE + YENİ ŞİFRE TEKRARI & ONAY */}
        {step === 3 && (
          <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-zinc-400">Yeni Şifre</label>
                {strength.label && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${strength.color}`}>
                    {strength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  autoFocus
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full p-2.5 pl-9 pr-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-3 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showNewPassword ? <Eye className="w-4 h-4" /> : <EyeClosed className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Yeni Şifre Tekrarı</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Yeni şifrenizi tekrar girin"
                  className="w-full p-2.5 pl-9 pr-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeClosed className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Şifre Güncelleniyor...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Şifremi Güncelle ve Onayla</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* ADIM 4: BAŞARI EKRANI */}
        {step === 4 && (
          <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-3 text-center">
            <CheckCircle2 className="w-10 h-10 mx-auto" />
            <p className="font-bold text-sm text-white">Şifreniz başarıyla güncellendi!</p>
            <p className="text-zinc-400 text-xs">
              Artık <strong className="text-zinc-200">{email}</strong> hesabınıza yeni şifrenizle giriş yapabilirsiniz.
            </p>
            <Link
              href="/giris"
              className="inline-flex items-center justify-center gap-1.5 mt-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl text-xs transition-colors"
            >
              <span>Giriş Ekranına Git</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
