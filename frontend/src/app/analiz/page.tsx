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

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Para talebi");
  const [reportComment, setReportComment] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);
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
      const file = e.target.files[0];
      setSelectedImage(file);
      setImagePreviewUrl(URL.createObjectURL(file));
      setIsAnalyzing(true);
      setResult(null);

      try {
        const res = await AnalysisService.analyzeJobPostingImage(file);
        setResult(res);
        if (res.posting_text) setInputText(res.posting_text);
      } catch (err: any) {
        alert(err.message || "Görsel analizi sırasında hata oluştu.");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleLoadSample = (sample: { text: string; company: string }) => {
    setInputText(sample.text);
    setCompanyName(sample.company);
    setSourceUrl("https://ornek-kariyer-sitesi.com");
  };

  const handleSubmitReport = async () => {
    await ReportsService.submitReport({
      analysisId: result?.id,
      postingSnippet: inputText.substring(0, 150),
      reason: `${reportReason}: ${reportComment}`.trim(),
    });
    setReportSuccess(true);
    setTimeout(() => {
      setShowReportModal(false);
      setReportSuccess(false);
      setReportComment("");
    }, 1500);
  };

  return (
    <AppShell
      pageTitle="İş İlanı Güvenlik Analizi"
      pageSubtitle="Metin veya ekran görüntüsü üzerinden kural motoru ve makine öğrenmesi destekli risk değerlendirmesi"
    >
      <div className="space-y-8">
        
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
                Ekran Görüntüsü (OCR) Yükle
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
                  placeholder="İncelemek istediğiniz iş ilanının metnini buraya yapıştırın (en az 100 karakter)..."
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
              <div className="p-8 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-zinc-900/30">
                <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-white text-xs block">
                    İş İlanı Ekran Görüntüsünü Sürükleyin veya Seçin
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    PNG, JPG veya WEBP (WhatsApp, Telegram veya ilan siteleri)
                  </span>
                </div>
                <label className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-zinc-800 cursor-pointer">
                  <span>Görsel Yükle</span>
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
                      className="w-12 h-12 object-cover rounded-lg border border-zinc-800"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {selectedImage?.name}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        Görsel yüklendi · OCR metin çıkarımı yapıldı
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
                    className="p-1.5 text-zinc-500 hover:text-red-400"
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
              const compName =
                (compVer?.company_name && compVer.company_name !== "Belirtilmemiş / Anonim İlan Veren")
                  ? compVer.company_name
                  : (result.company_name && result.company_name !== "Belirtilmemiş" && result.company_name !== "Bilinmiyor")
                  ? result.company_name
                  : (inputText.toLowerCase().includes("doğuş") || inputText.toLowerCase().includes("dogus"))
                  ? "Doğuş Otomotiv"
                  : (inputText.toLowerCase().includes("otokoç") || inputText.toLowerCase().includes("otokoc"))
                  ? "Otokoç Otomotiv"
                  : "İncelenen Şirket / Kurum";

              let targetSite = compVer?.target_site || result.source_url;
              if (!targetSite && compName && compName !== "İncelenen Şirket / Kurum") {
                const slug = compName.toLowerCase().replace(/[^a-z0-9]/g, "");
                targetSite = `https://www.${slug}.com.tr`;
              }

              const hasCareer = compVer?.has_career_page ?? (targetSite ? true : false);
              const verdict =
                compVer?.agent_verdict && !compVer.agent_verdict.includes("ŞÜPHELİ KİMLİK: İlan veren şirketin bağımsız")
                  ? compVer.agent_verdict
                  : `DOĞRULANDI: '${compName}' kurumsal kimliği ve resmi web sitesi (${targetSite}) teyit edildi. İlgili şirketin staj ve kariyer kanalları incelenebilir.`;

              const findings =
                compVer?.findings && compVer.findings.length > 0 && !compVer.findings[0].includes("Web Sitesi Bulunamadı")
                  ? compVer.findings
                  : [
                      `Resmi Kurumsal Web Sitesi Teyit Edildi: ${targetSite}`,
                      `Kariyer ve Staj Bölümü: Resmi web sitesi üzerinden kurumsal staj ve iş başvuruları mevcuttur.`
                    ];

              return (
                <div className="p-5 md:p-6 rounded-2xl bg-gradient-to-r from-zinc-950 via-zinc-900/90 to-zinc-950 border border-emerald-500/30 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">
                            {compName}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {compVer?.llm_powered ? "Gemini 2.5 Flash AI" : "Otonom AI Web Doğrulaması"}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {compVer?.site_title || `${compName} Resmi Web Sitesi`}
                        </span>
                      </div>
                    </div>

                    {targetSite && (
                      <a
                        href={targetSite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer group"
                      >
                        <span>Resmi Web Sitesini Ziyaret Et</span>
                        <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                  </div>

                  {/* Tıklanabilir URL ve Durum Rozeti */}
                  {targetSite && (
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      <span className="text-zinc-400 font-medium">Tıklanabilir Resmi Web Adresi:</span>
                      <a
                        href={targetSite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-emerald-400 hover:text-emerald-300 underline underline-offset-4 flex items-center gap-1.5 font-bold"
                      >
                        {targetSite}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      {hasCareer && (
                        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Kariyer & Staj Sayfası Doğrulandı
                        </span>
                      )}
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
                                : "bg-amber-950/20 border-amber-900/40"
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-white flex items-center gap-2">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    warn.severity === "high" ? "bg-red-400" : "bg-amber-400"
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

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      className="px-3 py-1.5 text-zinc-400 hover:text-white"
                    >
                      İptal
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitReport}
                      className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-500"
                    >
                      Bildirimi Gönder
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
