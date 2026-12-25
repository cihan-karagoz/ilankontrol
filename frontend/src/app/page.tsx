'use client';

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Search,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Zap,
  Lock,
  Layers,
  ChevronRight,
  Info,
  Download,
  Smartphone,
  Monitor,
  Apple,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* 1. Üst Navigasyon Çubuğu */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-900 bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white">
              İlanKontrol
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-400">
            <a href="#nasil-calisir" className="hover:text-white transition-colors">Nasıl Çalışır?</a>
            <a href="#ozellikler" className="hover:text-white transition-colors">Özellikler</a>
            <Link href="/indir" className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
              <Download className="w-3.5 h-3.5" />
              <span>Uygulamayı İndir</span>
            </Link>
            <Link href="/panel" className="hover:text-emerald-400 transition-colors">Kullanıcı Paneli</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/giris"
              className="px-3.5 py-1.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-900 transition-all"
            >
              Giriş Yap
            </Link>
            <Link
              href="/analiz"
              className="px-4 py-1.5 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
            >
              <span>Ücretsiz Başla</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        
        {/* 2. Hero Bölümü */}
        <section className="relative overflow-hidden pt-16 md:pt-24 pb-20 px-4 md:px-8">
          {/* Arka plan ışık efektleri */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Yapay Zekâ Destekli Şüpheli İlan Analiz Platformu</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-tight">
              İş İlanlarını Değerlendir. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Riskleri Önceden Gör.
              </span>
            </h1>

            <p className="text-sm md:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              Şüpheli iş ilanlarını analiz et, risk işaretlerini öğren ve başvurmadan önce daha bilinçli kararlar ver.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/analiz"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ücretsiz İlan Analiz Et</span>
              </Link>
              <Link
                href="/indir"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-900 border border-emerald-500/40 text-sm font-bold text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Uygulamayı İndir (APK / PC / iOS)</span>
              </Link>
            </div>

            {/* Canlı Ürün Önizleme Kartı (Sample Product Preview) */}
            <div className="pt-10">
              <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl max-w-2xl mx-auto text-left relative overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="font-mono text-zinc-400">Örnek Risk Değerlendirmesi</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 font-bold font-mono">
                    Yüksek Risk (88 / 100)
                  </span>
                </div>

                <div className="py-4 space-y-3">
                  <p className="text-xs text-zinc-300 font-mono line-clamp-2">
                    "Evden çalışarak haftalık 20.000 TL net kazanç! Başvurular yalnızca WhatsApp üzerinden kabul edilir. Sistem açılış bedeli olarak 650 TL IBAN hesabına..."
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-2">
                    <div className="p-2.5 rounded-xl bg-red-950/20 border border-red-900/40 text-red-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
                      <span>Ön Kayıt / Teminat Ücreti Talebi</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/40 text-amber-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                      <span>Resmi Olmayan WhatsApp İletişimi</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>EMSCAD ML + Kural Motoru Denetimi</span>
                  <Link href="/analiz" className="text-emerald-400 hover:underline font-semibold flex items-center gap-1">
                    <span>Kendiniz Deneyin</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 3. Nasıl Çalışır? (3 Adım) */}
        <section id="nasil-calisir" className="py-16 px-4 md:px-8 border-t border-zinc-900 bg-zinc-950/50">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-2">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">İşlem Adımları</span>
              <h2 className="text-2xl md:text-3xl font-black text-white">Nasıl Çalışır?</h2>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Üç basit adımda başvurmayı düşündüğünüz ilanın risk raporunu elde edin.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black flex items-center justify-center font-mono text-lg">
                  1
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">İlan metnini yapıştır</h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    İster metin olarak kopyalayın, isterseniz mobil mesajlaşma ekran görüntüsünü (screenshot) yükleyin.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black flex items-center justify-center font-mono text-lg">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Risk analizini başlat</h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Kural motoru, EMSCAD makine öğrenmesi ve şirket web sitesi doğrulama ajanı ilanı çok katmanlı incelesin.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black flex items-center justify-center font-mono text-lg">
                  3
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Risk puanını incele</h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    0-100 arası risk skoru, tespit edilen uyarı işaretleri ve iş arayanlar için somut öneriler içeren raporu alın.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Özellikler */}
        <section id="ozellikler" className="py-16 px-4 md:px-8 border-t border-zinc-900">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-2">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">Kabiliyetler</span>
              <h2 className="text-2xl md:text-3xl font-black text-white">Platform Özellikleri</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <Bot className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Yapay Zekâ Destekli Risk Analizi</h4>
                <p className="text-xs text-zinc-400">EMSCAD veri seti üzerinde eğitilmiş modellerle sahte ilan kalıplarını analiz eder.</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Açıklanabilir Risk Puanı</h4>
                <p className="text-xs text-zinc-400">Yalnızca bir puan vermekle kalmaz; hangi kelimelerin neden şüpheli olduğunu açıklar.</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <AlertTriangle className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Şüpheli Detayların Vurgulanması</h4>
                <p className="text-xs text-zinc-400">IBAN, teminat, şüpheli e-posta veya acil para transferi taleplerini net şekilde işaretler.</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <Layers className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Analiz Geçmişi</h4>
                <p className="text-xs text-zinc-400">Kayıtlı kullanıcılar önceki analiz sonuçlarını diledikleri zaman yeniden inceleyebilir.</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <ShieldAlert className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Topluluk Bildirimleri</h4>
                <p className="text-xs text-zinc-400">Şüpheli bir ilanı doğrudan platform moderasyon kuyruğuna ihbar edebilirsiniz.</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Moderatör İncelemesi</h4>
                <p className="text-xs text-zinc-400">Bildirilen şikayetler yetkili moderatörler tarafından onaylanır veya reddedilir.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4.5 Uygulamayı İndir Bölümü */}
        <section className="py-14 px-4 md:px-8 border-t border-zinc-900 bg-gradient-to-b from-zinc-950/60 to-black">
          <div className="max-w-5xl mx-auto p-6 md:p-8 rounded-3xl bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2.5 text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                <Download className="w-3.5 h-3.5" /> Çoklu Platform Desteği
              </span>
              <h2 className="text-xl md:text-2xl font-black text-white">
                Android, Windows ve iOS için İlanKontrol
              </h2>
              <p className="text-xs text-zinc-400 max-w-xl">
                Tüm sürümler GitHub Releases üzerinden doğrudan ve güvenli şekilde indirilir. Mobil veya masaüstü uygulamasını tek tıkla kurun.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1 text-[11px] text-zinc-300">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Android .APK
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
                  <Monitor className="w-3.5 h-3.5 text-cyan-400" /> Windows .ZIP
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
                  <Apple className="w-3.5 h-3.5 text-purple-400" /> iOS PWA &amp; .IPA
                </span>
              </div>
            </div>

            <Link
              href="/indir"
              className="flex-shrink-0 px-6 py-3 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>İndirme Merkezine Git</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* 5. Güvenlik, Etik & Sınırlar (Trust & Limitations) */}
        <section id="guvenlik" className="py-14 px-4 md:px-8 border-t border-zinc-900 bg-zinc-950/40">
          <div className="max-w-3xl mx-auto p-6 md:p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <div className="flex items-center gap-2.5 text-amber-400">
              <Info className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-bold uppercase tracking-wider font-mono">Önemli Etik Bilgilendirme ve Sistem Sınırları</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              İlanKontrol platformu, iş ilanlarındaki risk göstergelerini değerlendiren bir karar destek aracıdır.
              <strong> Sistemimiz hiçbir şirketi veya ilanı tek başına "kesin olarak sahte veya dolandırıcı" olarak etiketlemez.</strong>
              Tüm sonuçlar bir olasılık ve risk değerlendirmesi olup, nihai kararı vermeden önce kurumsal şirketin resmi kanallarını teyit etmeniz önerilir.
            </p>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-900 bg-black py-8 px-4 md:px-8 text-center space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400">
          <Link href="/analiz" className="hover:text-white">İlan Analiz</Link>
          <Link href="/indir" className="text-emerald-400 hover:text-emerald-300">Uygulamayı İndir</Link>
          <Link href="/giris" className="hover:text-white">Giriş Yap</Link>
          <Link href="/kayit" className="hover:text-white">Kayıt Ol</Link>
          <Link href="/panel" className="hover:text-white">Kullanıcı Paneli</Link>
        </div>
        <p className="text-xs text-zinc-500">
          İlanKontrol — Software Engineering | Beyza Nur Kurt · Merve Erkan · Beyzanur Özkan · Cihan Karagöz | Danışman: Dr. Mehmet Said Nur Yağmahan
        </p>
      </footer>

    </div>
  );
}
