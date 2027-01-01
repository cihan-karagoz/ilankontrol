'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  History,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Flag,
  CheckCircle2,
} from "lucide-react";
import { HistoryService } from "@/services/history.service";
import { ReportsService } from "@/services/reports.service";
import { AuthService } from "@/services/auth.service";
import { AnalysisResultData } from "@/mocks/demo-data";

export default function GecmisimPage() {
  const [items, setItems] = useState<AnalysisResultData[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("ALL");
  const [selectedItem, setSelectedItem] = useState<AnalysisResultData | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("Para talebi");
  const [reportComment, setReportComment] = useState("");
  const [reportStatus, setReportStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reportError, setReportError] = useState("");

  useEffect(() => {
    loadHistory();
    window.addEventListener("storage", loadHistory);
    return () => window.removeEventListener("storage", loadHistory);
  }, []);

  const loadHistory = async () => {
    // Önce yerel önbelleği anında göster, ardından sunucudan (PostgreSQL) tüm cihaz kayıtlarını çek
    const localList = HistoryService.getAnalyses();
    setItems(localList);

    setIsSyncing(true);
    try {
      const syncedList = await HistoryService.fetchAnalysesFromServer();
      setItems(syncedList);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bu analiz kaydını silmek istediğinizden emin misiniz?")) {
      await HistoryService.deleteAnalysisFromServer(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    }
  };

  const handleSubmitHistoryReport = async () => {
    if (!selectedItem) return;
    setReportError("");
    setReportStatus("sending");
    try {
      const currentUser = AuthService.getCurrentUser();
      const ok = await ReportsService.submitReport({
        analysisId: selectedItem.id,
        postingSnippet: (selectedItem.posting_text || selectedItem.job_title || "Şüpheli ilan").substring(0, 450),
        reason: `${reportReason}${reportComment.trim() ? `: ${reportComment.trim()}` : ""}`,
        userId: currentUser?.id,
        userEmail: currentUser?.email,
      });
      if (!ok) {
        setReportStatus("error");
        setReportError("Şikayet kaydedilemedi. Lütfen tekrar deneyin.");
        return;
      }
      setReportStatus("done");
      setReportComment("");
      setTimeout(() => {
        setShowReportForm(false);
        setReportStatus("idle");
      }, 1600);
    } catch (err: any) {
      setReportStatus("error");
      setReportError(err?.message || "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.");
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      (item.job_title && item.job_title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.company_name && item.company_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.posting_text.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRisk =
      riskFilter === "ALL" ||
      (riskFilter === "HIGH" && item.risk_level === "high") ||
      (riskFilter === "MEDIUM" && item.risk_level === "medium") ||
      (riskFilter === "LOW" && item.risk_level === "low");

    return matchesSearch && matchesRisk;
  });

  return (
    <AppShell
      pageTitle="Analiz Geçmişim"
      pageSubtitle="Daha önce incelediğiniz iş ilanları, risk puanları ve detaylı uyarı dökümleri"
    >
      <div className="space-y-6">
        
        {/* Filtre ve Arama Alanı */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İlan metni veya şirket ara..."
              className="w-full p-2 pl-9 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-zinc-500" />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none cursor-pointer"
            >
              <option value="ALL">Tüm Risk Seviyeleri</option>
              <option value="HIGH">Yalnızca Yüksek Risk</option>
              <option value="MEDIUM">Yalnızca Orta Risk</option>
              <option value="LOW">Yalnızca Düşük Risk</option>
            </select>

            <button
              type="button"
              onClick={loadHistory}
              disabled={isSyncing}
              title="Tüm cihazlardan senkronize et"
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{isSyncing ? "Eşitleniyor..." : "Yenile"}</span>
            </button>
          </div>
        </div>

        {/* Analiz Listesi */}
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
            <History className="w-10 h-10 text-zinc-600 mx-auto" />
            <h4 className="text-base font-bold text-white">Analiz Kaydı Bulunamadı</h4>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Arama kriterlerinize uyan bir kayıt bulunamadı veya henüz hiçbir ilan analiz etmediniz.
            </p>
            <Link
              href="/analiz"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>İlan Analiz Et</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm group-hover:text-emerald-400 transition-colors">
                      {item.job_title || "İş İlanı"}
                    </span>
                    <span className="text-[11px] text-zinc-500 font-mono">
                      · {item.company_name}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2 max-w-2xl font-mono">
                    "{item.posting_text}"
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-zinc-500 font-mono">
                    <span>{item.analyzed_at}</span>
                    <span>• {item.warnings.length} Uyarı Tespit Edildi</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <span
                    className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                      item.risk_level === "high"
                        ? "bg-red-500/10 border-red-500/30 text-red-400"
                        : item.risk_level === "medium"
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    }`}
                  >
                    {item.risk_score} / 100 ({item.risk_label_tr})
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleDelete(item.id, e)}
                    title="Analizi Sil"
                    className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detay İnceleme Modalı */}
        {selectedItem && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 space-y-5 max-h-[85vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div>
                  <h3 className="text-lg font-bold text-white">Analiz Detay Raporu</h3>
                  <span className="text-xs text-zinc-500 font-mono">ID: #{selectedItem.id} · {selectedItem.analyzed_at}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-3 py-1 rounded-lg bg-zinc-800 text-xs text-zinc-400 hover:text-white"
                >
                  Kapat
                </button>
              </div>

              <div className="p-4 rounded-xl bg-black border border-zinc-800 font-mono text-xs text-zinc-300 max-h-40 overflow-y-auto leading-relaxed">
                {selectedItem.posting_text}
              </div>

              <div className="flex items-center gap-4 text-xs font-mono p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                <div>
                  <span className="text-zinc-500 block">Risk Skoru</span>
                  <span className="text-xl font-bold text-white">{selectedItem.risk_score} / 100</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Kategori</span>
                  <span className="text-sm font-bold text-emerald-400">{selectedItem.risk_label_tr}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Model</span>
                  <span className="text-xs text-zinc-400">{selectedItem.model_version}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white">Tespit Edilen Uyarılar:</h4>
                {selectedItem.warnings.map((w, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1">
                    <span className="font-bold text-white block">{w.title}</span>
                    <span className="text-zinc-400 block">{w.description}</span>
                    <span className="text-[11px] text-emerald-400 block">Tavsiye: {w.recommendation}</span>
                  </div>
                ))}
              </div>

              {/* Geçmişten Doğrudan Moderatöre Şikayet Etme */}
              <div className="pt-4 border-t border-zinc-800 space-y-3 text-xs">
                {!showReportForm ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowReportForm(true);
                      setReportStatus("idle");
                      setReportError("");
                    }}
                    className="px-4 py-2 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 hover:bg-red-900/40 font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5 text-red-400" />
                    <span>Bu İlanı Moderatöre Bildir (Şikayet Et)</span>
                  </button>
                ) : reportStatus === "done" ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Şikayetiniz başarıyla moderatör kuyruğuna iletildi.</span>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                    <h4 className="font-bold text-white flex items-center gap-2">
                      <Flag className="w-3.5 h-3.5 text-red-400" />
                      Şüpheli İlan Şikayet Formu
                    </h4>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none"
                    >
                      <option value="Para talebi">Para talebi (Ön ücret / depozito)</option>
                      <option value="Kimlik bilgisi talebi">Erken kimlik bilgisi talebi</option>
                      <option value="Şüpheli iletişim yöntemi">Şüpheli iletişim (WhatsApp / Kişisel e-posta)</option>
                      <option value="Gerçek dışı iş koşulları">Gerçek dışı iş koşulları</option>
                      <option value="Diğer">Diğer şüpheli durumlar</option>
                    </select>
                    <textarea
                      value={reportComment}
                      onChange={(e) => setReportComment(e.target.value)}
                      rows={2}
                      placeholder="Açıklama (isteğe bağlı)..."
                      className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none"
                    />
                    {reportError && (
                      <p className="text-[11px] text-red-400 font-semibold">{reportError}</p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReportForm(false)}
                        className="px-3 py-1.5 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        Vazgeç
                      </button>
                      <button
                        type="button"
                        disabled={reportStatus === "sending"}
                        onClick={handleSubmitHistoryReport}
                        className="px-4 py-1.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                      >
                        {reportStatus === "sending" ? "Gönderiliyor..." : "Şikayeti Gönder"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </AppShell>
  );
}
