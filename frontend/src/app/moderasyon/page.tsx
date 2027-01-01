'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  Flag,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  FileText,
  User,
} from "lucide-react";
import { ModerationService, ReportItem } from "@/services/reports.service";
import { AuthService } from "@/services/auth.service";

export default function ModerasyonPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [moderatorNote, setModeratorNote] = useState<Record<string, string>>({});

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (!user || (user.role !== "moderator" && user.role !== "admin")) {
      setIsAuthorized(false);
    } else {
      setIsAuthorized(true);
      loadReports();
    }
  }, []);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const data = await ModerationService.getReports();
      setReports(data);
    } catch (e) {
      console.warn("Moderation reports fetch error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (id: string, status: "Approved" | "Rejected") => {
    const actionLabel = status === "Approved" ? "sahte ilan olarak ONAYLAMAK" : "REDDETMEK (temiz kabul etmek)";
    if (!confirm(`Bu raporu ${actionLabel} istediğinizden emin misiniz?`)) return;

    try {
      const ok = await ModerationService.updateStatus(id, status, moderatorNote[id]);
      if (ok) {
        setReports((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status, notes: moderatorNote[id] } : r))
        );
      } else {
        alert("Durum güncellenemedi. Lütfen tekrar deneyin.");
      }
    } catch (err: any) {
      alert(err?.message || "Sunucuya ulaşılamadı. Lütfen tekrar deneyin.");
    }
  };

  if (!isAuthorized) {
    return (
      <AppShell pageTitle="Yetkisiz Erişim">
        <div className="p-12 text-center rounded-2xl bg-zinc-950 border border-zinc-800 max-w-lg mx-auto space-y-4">
          <ShieldAlert className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Moderatör Yetkisi Gerekli</h2>
          <p className="text-xs text-zinc-400">
            Bu panel yalnızca <strong>Moderatör</strong> ve <strong>Yönetici</strong> hesapları için erişilebilirdir.
          </p>
          <Link
            href="/giris"
            className="inline-block px-4 py-2 bg-amber-500 text-black font-bold rounded-xl text-xs"
          >
            Moderatör Hesabıyla Giriş Yap
          </Link>
        </div>
      </AppShell>
    );
  }

  const pendingCount = reports.filter((r) => r.status === "Pending").length;
  const approvedCount = reports.filter((r) => r.status === "Approved").length;
  const rejectedCount = reports.filter((r) => r.status === "Rejected").length;

  return (
    <AppShell
      pageTitle="Moderasyon Merkezi"
      pageSubtitle="Kullanıcılar tarafından ihbar edilen şüpheli ilanları inceleyin ve karara bağlayın"
    >
      <div className="space-y-6">
        
        {/* İstatistik Sayaçları */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="text-xs text-amber-400 block">İnceleme Bekleyen</span>
            <span className="text-2xl font-bold text-white font-mono mt-1 block">{pendingCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="text-xs text-red-400 block">Onaylanan Sahte İlanlar</span>
            <span className="text-2xl font-bold text-white font-mono mt-1 block">{approvedCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="text-xs text-emerald-400 block">Reddedilen Raporlar</span>
            <span className="text-2xl font-bold text-white font-mono mt-1 block">{rejectedCount}</span>
          </div>
        </div>

        {/* İhbar Listesi */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-400" />
              İhbar Kuyruğu ({reports.length})
            </h3>
            <button
              onClick={loadReports}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>Yenile</span>
            </button>
          </div>

          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-400">#{report.id}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        report.status === "Pending"
                          ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                          : report.status === "Approved"
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-zinc-800 border-zinc-700 text-zinc-400"
                      }`}
                    >
                      {report.status === "Pending"
                        ? "Beklemede (Pending)"
                        : report.status === "Approved"
                        ? "Onaylandı (Sahte İlan)"
                        : "Reddedildi (Temiz)"}
                    </span>
                  </div>
                  <span className="text-zinc-500 font-mono text-[11px]">{report.timestamp}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 font-mono text-xs text-zinc-300 leading-relaxed">
                  "{report.posting_snippet}"
                </div>

                <div className="text-xs space-y-1">
                  <span className="text-zinc-400 font-semibold block">Şikayet Nedeni:</span>
                  <p className="text-zinc-200">{report.reason}</p>
                </div>

                {report.status === "Pending" && (
                  <div className="pt-2 border-t border-zinc-900 space-y-3">
                    <input
                      type="text"
                      placeholder="Moderatör inceleme notu ekleyin (opsiyonel)..."
                      value={moderatorNote[report.id] || ""}
                      onChange={(e) =>
                        setModeratorNote({ ...moderatorNote, [report.id]: e.target.value })
                      }
                      className="w-full p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none"
                    />

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500">Bildiren: {report.reported_by}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAction(report.id, "Rejected")}
                          className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                        >
                          Raporu Reddet (Temiz)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(report.id, "Approved")}
                          className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white font-bold hover:bg-red-500 shadow-lg shadow-red-600/20"
                        >
                          Sahte İlan Olarak Onayla
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </AppShell>
  );
}
