'use client';

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function SifremiUnuttumPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative">
      <div className="absolute top-6 left-6 z-50">
        <Link
          href="/giris"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-all backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Girişe Dön</span>
        </Link>
      </div>

      <div className="w-full max-w-md p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl">
        <div className="text-center space-y-2 mb-6">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="w-6 h-6 text-black stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Şifre Sıfırlama</h1>
          <p className="text-xs text-zinc-400">Hesabınıza ait e-posta adresini girin</p>
        </div>

        {submitted ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-2 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto" />
            <p className="font-semibold">
              Eğer bu e-posta adresiyle eşleşen bir hesap varsa, şifre sıfırlama bağlantısı gönderilmiştir.
            </p>
            <p className="text-zinc-500 text-[11px]">Lütfen gelen kutunuzu ve spam klasörünüzü kontrol edin.</p>
            <Link href="/giris" className="inline-block mt-3 px-4 py-1.5 bg-emerald-500 text-black font-bold rounded-lg text-xs">
              Giriş Ekranına Dön
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">E-posta Adresi</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kayitli@eposta.com"
                  className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              Şifre Sıfırlama Bağlantısı Gönder
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
