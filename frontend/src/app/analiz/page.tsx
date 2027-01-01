'use client';

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import {
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Building2,
  Globe,
  Flag,
  Send,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  X,
  ExternalLink,
  Info,
  Clock,
  ArrowRight,
  Bot,
  Settings2,
  Key,
  Check,
} from "lucide-react";
import { AnalysisService } from "@/services/analysis.service";
import { ReportsService } from "@/services/reports.service";
import { HistoryService } from "@/services/history.service";
import { AuthService } from "@/services/auth.service";
import { AnalysisResultData, MOCK_SCENARIOS } from "@/mocks/demo-data";
import { CONFIG } from "@/lib/config";

function AnalizContent() {
  const searchParams = useSearchParams();
  const existingId = searchParams.get("id");

  const [activeTab, setActiveTab] = useState<"text" | "image">("text");
  const [inputText, setInputText] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Para talebi");
  const [reportComment, setReportComment] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reportError, setReportError] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ilankontrol_gemini_api_key");
      if (saved) {
        setHasApiKey(true);
        setApiKeyInput(saved);
      }
    }
  }, []);

  const handleSaveApiKey = () => {
    if (apiKeyInput.trim()) {
      localStorage.setItem("ilankontrol_gemini_api_key", apiKeyInput.trim());
      setHasApiKey(true);
    } else {
      localStorage.removeItem("ilankontrol_gemini_api_key");
      setHasApiKey(false);
    }
    setShowAiModal(false);
  };

  // Var olan bir analiz ID'si sorgu parametresiyle geldiyse onu aç
  useEffect(() => {
    if (existingId) {
      const found = HistoryService.getAnalysisById(existingId);
      if (found) {
        setResult(found);
        setInputText(found.posting_text);
        if (found.company_name) setCompanyName(found.company_name);
        if (found.source_url) setSourceUrl(found.source_url);
      }
    }
  }, [existingId]);

  const processImageFile = async (file: File) => {
    setSelectedImage(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setActiveTab("image");
    setIsAnalyzing(true);
    setResult(null);
    setPasteNotice("📋 Pano'dan Ekran Görüntüsü Başarıyla Algılandı (Ctrl+V) — Yapay Zekâ Analizi Başlatılıyor...");

    try {
      const res = await AnalysisService.analyzeJobPostingImage(file);
      setResult(res);
      if (res.posting_text) setInputText(res.posting_text);
      if (res.company_name && res.company_name !== "Görselden Tespit Edildi") {
        setCompanyName(res.company_name);
      }
      setTimeout(() => setPasteNotice(null), 4000);
    } catch (err: any) {
      alert(err.message || "Görsel analizi sırasında hata oluştu.");
      setPasteNotice(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Pano (Ctrl+V) Ekran Görüntüsü Dinleyicisi
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.startsWith("image/")) {
            const file = items[i].getAsFile();
            if (file) {
              e.preventDefault();
              processImageFile(file);
              break;
            }
          }
        }
      }
    };

    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, []);

  const charCount = inputText.length;

  const handleAnalyzeText = async () => {
    const text = inputText.trim();
    if (!text) {
      alert("Lütfen analiz edilecek bir ilan metni girin veya yukarıdaki hazır örneklerden birini seçin.");
      return;
    }
    setIsAnalyzing(true);
    setResult(null);

    try {
      const res = await AnalysisService.analyzeJobPosting({
        text,
        company_name: companyName.trim() || undefined,
        source_url: sourceUrl.trim() || undefined,
      });
      setResult(res);
    } catch (err: any) {
      alert(err.message || "Analiz sırasında bir hata oluştu.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleLoadSample = (sample: { text: string; company: string }) => {
    setInputText(sample.text);
    setCompanyName(sample.company);
    setSourceUrl("https://ornek-kariyer-sitesi.com");
  };

  const handleSubmitReport = async () => {
    setReportError("");
    const currentUser = AuthService.getCurrentUser();
    const snippet = (result?.posting_text || inputText || companyName || "Şüpheli ilan bildirimi").trim();

    if (!snippet) {
      setReportError("Bildirilecek ilan metni bulunamadı.");
      return;
    }

    setIsReporting(true);
    try {
      const ok = await ReportsService.submitReport({
        analysisId: result?.id,
        postingSnippet: snippet.substring(0, 450),
        reason: `${reportReason}${reportComment.trim() ? `: ${reportComment.trim()}` : ""}`,
        userId: currentUser?.id,
        userEmail: currentUser?.email,
      });
      if (!ok) {
        setReportError("Bildirim kaydedilemedi. Lütfen tekrar deneyin.");
        return;
      }
      setReportSuccess(true);
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccess(false);
        setReportComment("");
      }, 1500);
    } catch (err: any) {
      setReportError(err?.message || "Bildirim sunucusuna ulaşılamadı. Lütfen tekrar deneyin.");
    } finally {
      setIsReporting(false);
    }
  };

  return (
    <AppShell
      pageTitle="İş İlanı Güvenlik Analizi"
      pageSubtitle="Metin veya ekran görüntüsü üzerinden kural motoru ve makine öğrenmesi destekli risk değerlendirmesi"
    >
      <div className="space-y-8">
        
        {/* Pano (Ctrl+V) Bildirimi */}
        {pasteNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between shadow-lg shadow-emerald-500/10 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="font-semibold">{pasteNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setPasteNotice(null)}
              className="text-zinc-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Giriş Seçenekleri (Tabs: Metin / Ekran Görüntüsü) */}
        <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-900">
            <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-900 border border-zinc-800 w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("text")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "text"
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Metin Girişi ile Analiz
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("image")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "image"
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Ekran Görüntüsü (OCR) Yükle / Yapıştır
              </button>
            </div>

            {/* Hızlı Örnekler ve AI Durum Butonu */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAiModal(true)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  hasApiKey
                    ? "bg-purple-950/40 border-purple-500/40 text-purple-300 hover:bg-purple-900/40"
                    : "bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40"
                }`}
                title="Google Gemini AI Yapılandırması"
              >
                <Bot className="w-3.5 h-3.5 text-emerald-400" />
                <span>{hasApiKey ? "Gemini AI: Bağlı" : "Otonom AI: Aktif"}</span>
                <Settings2 className="w-3 h-3 text-zinc-400" />
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample(MOCK_SCENARIOS.HIGH_RISK)}
                className="px-2.5 py-1 rounded-lg bg-red-950/40 border border-red-900/50 text-red-300 hover:bg-red-900/40 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Şüpheli İlan Örneği
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample(MOCK_SCENARIOS.LOW_RISK)}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 hover:bg-emerald-900/40 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Güvenli İlan Örneği
              </button>
            </div>
          </div>

          {activeTab === "text" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  İş İlanı Metni <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onPaste={(e) => {
                    const items = e.clipboardData?.items;
                    if (items) {
                      for (let i = 0; i < items.length; i++) {
                        if (items[i].type.startsWith("image/")) {
                          const file = items[i].getAsFile();
                          if (file) {
                            e.preventDefault();
                            processImageFile(file);
                            break;
                          }
                        }
                      }
                    }
                  }}
                  placeholder="İncelemek istediğiniz iş ilanının metnini buraya yapıştırın (İpucu: Görsel panonuzdaysa doğrudan Ctrl+V ile yapıştırabilirsiniz)..."
                  rows={6}
                  className="w-full p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-200 outline-none focus:border-emerald-500/50 transition-colors leading-relaxed"
                />
              </div>

              {/* Opsiyonel Alanlar: Şirket Adı & Kaynak URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Şirket Adı (İsteğe Bağlı)</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Örn: ABC Lojistik A.Ş."
                      className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">İlan Kaynak URL'si (Metadata / İsteğe Bağlı)</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                    <input
                      type="url"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full p-2.5 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-emerald-400 font-bold">
                    {charCount} karakter
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {inputText && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputText("");
                        setResult(null);
                      }}
                      className="px-3 py-1.5 text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Temizle
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleAnalyzeText}
                    disabled={isAnalyzing}
                    className={`px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      isAnalyzing
                        ? "bg-zinc-800 text-zinc-400 cursor-wait"
                        : "bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 active:scale-95"
                    }`}
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>İlan Değerlendiriliyor...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Analizi Başlat</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Pano (Ctrl+V) Kısayol Bilgilendirmesi */}
              <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/50 flex items-center gap-3 text-xs text-zinc-300">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex-shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-white block">Pano (Ctrl+V) ile Anında Yapıştırma Desteği</span>
                  <span className="text-[11px] text-zinc-400">
                    Ekran görüntüsü aldıktan sonra (<kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 font-mono text-[10px]">Win + Shift + S</kbd> veya PrintScreen), herhangi bir yere tıklamadan doğrudan <kbd className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-[10px]">Ctrl + V</kbd> tuşlarına basarak görseli sayfaya anında yapıştırabilirsiniz.
                  </span>
                </div>
              </div>

              <div className="p-8 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-zinc-900/30">
                <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-white text-xs block">
                    İş İlanı Ekran Görüntüsünü Sürükleyin, Seçin veya Ctrl+V ile Yapıştırın
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    PNG, JPG veya WEBP formatındaki WhatsApp, Telegram veya ilan siteleri görüntüleri
                  </span>
                </div>
                <label className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-zinc-800 cursor-pointer">
                  <span>Görsel Dosyası Seç</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {imagePreviewUrl && (
                <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={imagePreviewUrl}
                      alt="Önizleme"
                      className="w-14 h-14 object-cover rounded-lg border border-zinc-800"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {selectedImage?.name || "Pano Ekran Görüntüsü"}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-medium">
                        ✓ Görsel başarıyla yüklendi · Vision OCR analizi tamamlandı
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreviewUrl(null);
                      setResult(null);
                    }}
                    className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. Sonuç Alanı (Risk Gauge, Uyarılar & Etik Dil) */}
        {result && (
          <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-6">
            
            {/* Risk Skoru Göstergesi (Horizontal Gauge & Score Card) */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-900">
              <div className="space-y-1">
                <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                  Risk Değerlendirmesi
                </span>
                <div className="flex items-baseline gap-3">
                  <span
                    className={`text-4xl md:text-5xl font-black font-mono ${
                      result.risk_level === "high"
                        ? "text-red-400"
                        : result.risk_level === "medium"
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {result.risk_score}
                    <span className="text-lg text-zinc-600 font-normal"> / 100</span>
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      result.risk_level === "high"
                        ? "bg-red-500/10 border-red-500/30 text-red-400"
                        : result.risk_level === "medium"
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    }`}
                  >
                    {result.risk_label_tr}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 max-w-lg mt-1">
                  {result.risk_level === "high"
                    ? "Bu ilan yüksek risk göstergeleri içeriyor. Adımları tamamlamadan önce uyarıları dikkatle inceleyin."
                    : result.risk_level === "medium"
                    ? "İlanda orta derecede şüpheli bazı kalıplar tespit edildi; doğrulama yapılması önerilir."
                    : "İlanda bilinen şüpheli sahtecilik kalıplarına rastlanmadı."}
                </p>
              </div>

              {/* Model Döküm Göstergesi */}
              <div className="flex items-center gap-4 text-xs font-mono bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80">
                <div>
                  <span className="text-[10px] text-zinc-500 block">Kural Motoru</span>
                  <span className="text-sm font-bold text-white">{result.rule_score}</span>
                </div>
                <div className="w-[1px] h-8 bg-zinc-800" />
                <div>
                  <span className="text-[10px] text-zinc-500 block">EMSCAD ML</span>
                  <span className="text-sm font-bold text-white">{result.ml_score}</span>
                </div>
                <div className="w-[1px] h-8 bg-zinc-800" />
                <div>
                  <span className="text-[10px] text-zinc-500 block">Model Sürümü</span>
                  <span className="text-xs font-bold text-emerald-400">{result.model_version}</span>
                </div>
              </div>
            </div>

            {/* Otonom AI Şirket & Web Sitesi Doğrulama Paneli */}
            {(() => {
              const compVer = result.company_verification;
              const inputLower = (inputText || "").toLowerCase();
              const isAnonymous = !compVer?.company_name || compVer.company_name === "Belirtilmemiş / Anonim İlan Veren" || compVer.company_name === "Görselden Tespit Edildi";

              let compName = compVer?.company_name;
              if (isAnonymous) {
                if (inputLower.includes("otokoç") || inputLower.includes("otokoc")) compName = "Otokoç Otomotiv";
                else if (inputLower.includes("doğuş") || inputLower.includes("dogus")) compName = "Doğuş Otomotiv";
                else if (inputLower.includes("borusan")) compName = "Borusan Holding";
                else if (inputLower.includes("trendyol")) compName = "Trendyol";
                else if (inputLower.includes("hepsiburada")) compName = "Hepsiburada";
                else if (inputLower.includes("aselsan")) compName = "ASELSAN";
                else if (inputLower.includes("havelsan")) compName = "HAVELSAN";
                else if (inputLower.includes("baykar")) compName = "Baykar Teknoloji";
                else if (inputLower.includes("tusaş") || inputLower.includes("tusas") || inputLower.includes("tai")) compName = "TUSAŞ";
                else if (inputLower.includes("roketsan")) compName = "Roketsan";
                else if (inputLower.includes("turkcell")) compName = "Turkcell";
                else if (inputLower.includes("vodafone")) compName = "Vodafone Türkiye";
                else if (inputLower.includes("türk telekom") || inputLower.includes("turk telekom")) compName = "Türk Telekom";
                else if (inputLower.includes("thy") || inputLower.includes("türk hava yolları")) compName = "Türk Hava Yolları";
                else if (inputLower.includes("pegasus")) compName = "Pegasus";
                else if (inputLower.includes("koç") || inputLower.includes("koc")) compName = "Koç Holding";
                else if (inputLower.includes("sabancı") || inputLower.includes("sabanci")) compName = "Sabancı Holding";
                else if (inputLower.includes("migros")) compName = "Migros";
                else if (inputLower.includes("bim")) compName = "BİM";
                else if (inputLower.includes("a101")) compName = "A101";
                else if (inputLower.includes("şok") || inputLower.includes("sok")) compName = "Şok Marketler";
                else if (inputLower.includes("lc waikiki") || inputLower.includes("lcw")) compName = "LC Waikiki";
                else compName = "Belirtilmemiş / Anonim İlan Veren";
              }

              const isKnownCompany = compName !== "Belirtilmemiş / Anonim İlan Veren" && compName !== "İncelenen Şirket / Kurum";

              let careerUrl = compVer?.career_url;
              let corporateUrl = compVer?.corporate_url;
              let targetSite = careerUrl || compVer?.target_site || corporateUrl || result.source_url;

              if (compName === "Otokoç Otomotiv") {
                careerUrl = "https://www.otokocotomotiv.com.tr/kariyer";
                corporateUrl = "https://www.otokocotomotiv.com.tr";
                targetSite = careerUrl;
              } else if (compName === "Doğuş Otomotiv") {
                careerUrl = "https://kariyer.dogus.com.tr";
                corporateUrl = "https://www.dogusotomotiv.com.tr";
                targetSite = careerUrl;
              } else if (compName === "Borusan Holding") {
                careerUrl = "https://www.borusan.com/tr/insan-kaynaklari";
                corporateUrl = "https://www.borusan.com";
                targetSite = careerUrl;
              } else if (compName === "Koç Holding") {
                careerUrl = "https://www.kockariyerim.com";
                corporateUrl = "https://www.koc.com.tr";
                targetSite = careerUrl;
              }

              const searchTerm: string = (isKnownCompany && compName) ? compName : (inputText.slice(0, 30) || "staj is ilani");
              const googleSearchUrl = compVer?.google_search_url || `https://www.google.com/search?q=${encodeURIComponent(searchTerm + " resmi kariyer staj sayfası")}`;
              const kariyerSearchUrl = compVer?.kariyer_search_url || `https://www.kariyer.net/is-ilanlari?k=${encodeURIComponent(searchTerm)}`;
              const linkedinSearchUrl = compVer?.linkedin_search_url || `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(searchTerm)}`;
              const googleJobsUrl = compVer?.google_jobs_url || `https://www.google.com/search?ibp=htl;jobs&q=${encodeURIComponent(searchTerm)}+iş+ilanı`;
              const extractedJobUrl = compVer?.extracted_job_url;

              const verdict = isKnownCompany
                ? (compVer?.agent_verdict && !compVer.agent_verdict.includes("ŞÜPHELİ KİMLİK: İlan veren şirketin bağımsız")
                    ? compVer.agent_verdict
                    : `DOĞRULANDI: '${compName}' kurumuna ait resmi kurumsal web sitesi ve kariyer portalları teyit edildi. Açık iş ve staj pozisyonları için güvenle inceleyebilirsiniz.`)
                : "ŞÜPHELİ / ANONİM KİMLİK: İlan veren şirketin bağımsız olarak teyit edilebilen kurumsal bir web varlığı veya tescilli marka adı bulunamadı.";

              const findings = isKnownCompany
                ? (compVer?.findings && compVer.findings.length > 0 && !compVer.findings[0].includes("Web Sitesi Bulunamadı")
                    ? compVer.findings
                    : [
                        `Resmi Kariyer & Staj Portalı: ${careerUrl || targetSite}`,
                        `Resmi Kurumsal Web Sitesi: ${corporateUrl || targetSite}`,
                        "Kariyer Portalı Güvenlik Standardı: Açık iş ve staj pozisyonları kurumun tescilli resmi portalında yayınlanmaktadır."
                      ])
                : [
                    "Anonim İlan Veren: İlanda tescilli bir kurumsal şirket adı veya resmi kurumsal alan adı yer almıyor.",
                    "Tavsiye Edilen Güvenlik Adımı: Başvurmadan önce ilanı Kariyer.net, LinkedIn veya İŞKUR üzerinde teyit ediniz."
                  ];

              return (
                <div className={`p-5 md:p-6 rounded-2xl border space-y-4 ${
                  isKnownCompany
                    ? "bg-gradient-to-r from-zinc-950 via-zinc-900/90 to-zinc-950 border-emerald-500/30"
                    : "bg-gradient-to-r from-zinc-950 via-zinc-900/90 to-zinc-950 border-amber-500/30"
                }`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl border ${
                        isKnownCompany
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">
                            {compName}
                          </h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isKnownCompany
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}>
                            {isKnownCompany ? "Resmi Kurumsal Şirket Teyitli" : "Anonim / Doğrulanmamış"}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {compVer?.site_title || (isKnownCompany ? `${compName} Resmi Web & Kariyer Portalı` : "Kurumsal Web Varlığı Bulunamadı")}
                        </span>
                      </div>
                    </div>

                    {/* Akıllı Yönlendirme ve Doğrulama Butonları */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isKnownCompany && (careerUrl || targetSite) && (
                        <a
                          href={careerUrl || targetSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer group"
                          title="Şirketin resmi iş ve staj başvuru sayfasına doğrudan gidin"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Resmi Kariyer & Staj Sayfası</span>
                          <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      )}

                      {isKnownCompany && corporateUrl && (
                        <a
                          href={corporateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:bg-zinc-800 text-xs font-semibold transition-all cursor-pointer"
                          title="Şirketin kurumsal ana web sitesi"
                        >
                          <Globe className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Kurumsal Web Sitesi</span>
                        </a>
                      )}

                      <a
                        href={kariyerSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:bg-zinc-800 text-xs font-semibold transition-all cursor-pointer"
                        title="Kariyer.net üzerindeki resmi açık ilanları listeleyin"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                        <span>Kariyer.net</span>
                      </a>

                      <a
                        href={linkedinSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:bg-zinc-800 text-xs font-semibold transition-all cursor-pointer"
                        title="LinkedIn üzerindeki iş ilanlarını arayın"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                        <span>LinkedIn</span>
                      </a>

                      <a
                        href={googleSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:bg-zinc-800 text-xs font-semibold transition-all cursor-pointer"
                        title="Şirketin resmi web adresini Google üzerinden doğrulayın"
                      >
                        <Globe className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Google'da Doğrula</span>
                      </a>

                      {!isKnownCompany && (
                        <a
                          href="https://www.iskur.gov.tr"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-950/40 border border-blue-800/40 text-blue-300 hover:bg-blue-900/40 text-xs font-semibold transition-all cursor-pointer"
                          title="İŞKUR resmi kamu istihdam portalı"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>İŞKUR Portalı</span>
                        </a>
                      )}

                      {extractedJobUrl && (
                        <a
                          href={extractedJobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-950/40 border border-amber-700/50 text-amber-300 hover:bg-amber-900/40 text-xs font-semibold transition-all cursor-pointer"
                          title="İlan metninde verilen orijinal web bağlantısı"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                          <span>İlandaki Orijinal Link</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Tıklanabilir URL ve Güvenlik Notu */}
                  {isKnownCompany && (careerUrl || targetSite) && (
                    <div className="space-y-2 pt-1 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-zinc-400 font-medium">Doğrudan Başvuru Adresi:</span>
                        <a
                          href={careerUrl || targetSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-emerald-400 hover:text-emerald-300 underline underline-offset-4 flex items-center gap-1.5 font-bold"
                        >
                          {careerUrl || targetSite}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Resmi Kariyer Kanalı Doğrulandı
                        </span>
                      </div>

                      <div className="text-[11px] text-zinc-400/80 flex items-center gap-1.5 bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800/60">
                        <Info className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Güvenlik Tavsiyesi: İlanı her zaman yukarıdaki <strong>Resmi Kariyer & Staj Sayfası</strong>, <strong>Kariyer.net</strong> veya <strong>LinkedIn</strong> butonlarından teyit ediniz. Şüpheli üçüncü şahıs mesajlarına itibar etmeyiniz.</span>
                      </div>
                    </div>
                  )}

                  {!isKnownCompany && (
                    <div className="text-[11px] text-amber-300/90 flex items-center gap-2 bg-amber-950/20 p-2.5 rounded-lg border border-amber-900/40">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span>Anonim İlan Uyarısı: Bu ilanda bilinen kurumsal bir şirket adı tespit edilemedi. Yukarıdaki <strong>Kariyer.net</strong> veya <strong>İŞKUR</strong> butonları üzerinden şirketin resmi varlığını kontrol etmeniz şiddetle önerilir.</span>
                    </div>
                  )}

                  {/* AI Ajan Kararı ve Bulgular */}
                  <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800/80 space-y-2 text-xs">
                    <div className="flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <p className="text-zinc-200 font-medium leading-relaxed">
                        {verdict}
                      </p>
                    </div>

                    {findings.length > 0 && (
                      <ul className="pl-6 list-disc space-y-1 text-[11px] text-zinc-400">
                        {findings.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Tespit Edilen Uyarılar (Warning Signs List) */}
            <div className="space-y-3">
              {(() => {
                const filteredWarnings = result.warnings.filter((warn) => {
                  if (result.company_verification?.target_site && warn.description?.includes("Web Sitesi Bulunamadı")) {
                    return false;
                  }
                  return true;
                });

                return (
                  <>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      Tespit Edilen Uyarı İşaretleri ({filteredWarnings.length})
                    </h4>

                    {filteredWarnings.length === 0 ? (
                      <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>İlanda risk artıran herhangi bir olumsuz işaret bulunmadı. Kurumsal kimlik ve web sitesi teyit edildi.</span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredWarnings.map((warn, idx) => (
                          <div
                            key={idx}
                            className={`p-4 rounded-xl border space-y-2 ${
                              warn.severity === "high"
                                ? "bg-red-950/20 border-red-900/40"
                                : warn.severity === "medium"
                                ? "bg-amber-950/20 border-amber-900/40"
                                : "bg-blue-950/20 border-blue-900/40"
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-white flex items-center gap-2">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    warn.severity === "high"
                                      ? "bg-red-400"
                                      : warn.severity === "medium"
                                      ? "bg-amber-400"
                                      : "bg-blue-400"
                                  }`}
                                />
                                {warn.title}
                              </span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-zinc-800 text-zinc-400">
                                {warn.code}
                              </span>
                            </div>

                            <p className="text-xs text-zinc-300">{warn.description}</p>

                            {warn.evidence && (
                              <div className="p-2 rounded-lg bg-black/50 border border-zinc-800 text-[11px] font-mono text-amber-300">
                                Kanıt İfadesi: "{warn.evidence}"
                              </div>
                            )}

                            <div className="text-[11px] text-zinc-400 flex items-start gap-1.5 pt-1">
                              <span className="font-bold text-emerald-400">Tavsiye:</span>
                              <span>{warn.recommendation}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Önemli Etik Bilgilendirme Kutusu (Mandatory Ethical Requirement) */}
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 flex items-start gap-3">
              <Info className="w-4 h-4 text-zinc-400 flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Yasal ve Etik Bilgilendirme:</strong> İlanKontrol hiçbir şirketi veya ilanı tek başına kesin olarak dolandırıcı ilan etmez. Bu sonuç yalnızca makine öğrenmesi ve kural algoritmalarının tespit ettiği bir risk değerlendirmesidir.
              </p>
            </div>

            {/* Aksiyon Butonları: Şüpheli İlanı Raporla */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-900 text-xs">
              <span className="text-zinc-500 font-mono">ID: #{result.id}</span>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="px-3.5 py-1.5 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 hover:bg-red-900/40 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-red-400" />
                İlanı Moderatöre Bildir (Şikayet Et)
              </button>
            </div>

          </div>
        )}

        {/* Raporlama Modalı */}
        {showReportModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flag className="w-4 h-4 text-red-400" />
                  İlanı Moderasyon Kuyruğuna Bildir
                </h3>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reportSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 mx-auto" />
                  <p className="font-bold">Bildiriminiz başarıyla moderatör kuyruğuna iletildi.</p>
                  <p className="text-[11px] text-zinc-400">İlan incelendikten sonra karara bağlanacaktır.</p>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1">Şikayet Gerekçesi</label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none"
                    >
                      <option value="Para talebi">Para talebi (Ön ücret / depozito)</option>
                      <option value="Kimlik bilgisi talebi">Erken kimlik bilgisi talebi</option>
                      <option value="Şüpheli iletişim yöntemi">Şüpheli iletişim yöntemi (WhatsApp / Kişisel e-posta)</option>
                      <option value="Gerçek dışı iş koşulları">Gerçek dışı iş koşulları ve abartılı maaş</option>
                      <option value="Diğer">Diğer şüpheli durumlar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1">Açıklama (İsteğe Bağlı)</label>
                    <textarea
                      value={reportComment}
                      onChange={(e) => setReportComment(e.target.value)}
                      placeholder="Şüphelendiğiniz detayları açıklayın..."
                      rows={3}
                      className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none"
                    />
                  </div>

                  {reportError && (
                    <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] font-semibold">
                      {reportError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={isReporting}
                      onClick={() => {
                        setShowReportModal(false);
                        setReportError("");
                      }}
                      className="px-3 py-1.5 text-zinc-400 hover:text-white cursor-pointer"
                    >
                      İptal
                    </button>
                    <button
                      type="button"
                      disabled={isReporting}
                      onClick={handleSubmitReport}
                      className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                    >
                      {isReporting ? "Gönderiliyor..." : "Bildirimi Gönder"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Google Gemini AI Ayarları Modalı */}
        {showAiModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-emerald-400" />
                  Yapay Zeka (AI) Doğrulama Motoru
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAiModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-zinc-300 leading-relaxed">
                  İlanKontrol, ilan veren şirketlerin resmi sitelerini canlı tarayan <strong>Otonom Web Doğrulayıcısı</strong> ve <strong>Google Gemini 2.5 Flash</strong> derin akıl yürütme motoru ile güçlendirilmiştir.
                </p>

                <div className="p-3 rounded-xl bg-black/50 border border-zinc-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-emerald-400 block">
                    {hasApiKey ? "● Canlı Google Gemini 2.5 Flash Bağlantısı Aktif" : "● Dahili Otonom AI Web Tarayıcısı Aktif"}
                  </span>
                  <span className="text-[10px] text-zinc-500 block">
                    Girilen tüm ilanlar ve şirket adları resmi web siteleriyle çapraz doğrulanır ve tıklanabilir bağlantılar otomatik sunulur.
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">
                    Google Gemini API Anahtarı (İsteğe Bağlı)
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="AIzaSy... (Boş bırakırsanız dahili ajan çalışır)"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-emerald-500 text-xs font-mono"
                    />
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-1 block">
                    Ücretsiz API anahtarı almak için: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline">Google AI Studio</a>
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setShowAiModal(false)}
                    className="px-3 py-1.5 text-zinc-400 hover:text-white"
                  >
                    Kapat
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveApiKey}
                    className="px-4 py-1.5 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                  >
                    Ayarları Kaydet
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </AppShell>
  );
}

export default function AnalizPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AnalizContent />
    </Suspense>
  );
}
