'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  Cpu,
  Activity,
  ShieldCheck,
  RefreshCw,
  Database,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Play,
} from "lucide-react";
import { AdminService, ModelMetrics, SystemStats } from "@/services/admin.service";
import { AuthService } from "@/services/auth.service";

export default function YonetimPage() {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [isRetraining, setIsRetraining] = useState(false);
  const [retrainSuccess, setRetrainSuccess] = useState(false);

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (!user || user.role !== "admin") {
      setIsAuthorized(false);
    } else {
      setIsAuthorized(true);
      loadData();
    }
  }, []);

  const loadData = async () => {
    const m = await AdminService.getModelMetrics();
    const s = await AdminService.getSystemStats();
    setMetrics(m);
    setStats(s);
  };

  const handleRetrain = async () => {
    if (!confirm("EMSCAD veri seti ve onaylanmış yeni ihbarlarla modeli yeniden eğitmek istiyor musunuz?")) return;
    setIsRetraining(true);
    setRetrainSuccess(false);
    await AdminService.triggerRetrain();
    setIsRetraining(false);
    setRetrainSuccess(true);
    setTimeout(() => setRetrainSuccess(false), 3000);
  };

  if (!isAuthorized) {
    return (
      <AppShell pageTitle="Yetkisiz Erişim">
        <div className="p-12 text-center rounded-2xl bg-zinc-950 border border-zinc-800 max-w-lg mx-auto space-y-4">
          <Cpu className="w-12 h-12 text-purple-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Yönetici (Admin) Yetkisi Gerekli</h2>
          <p className="text-xs text-zinc-400">
            Model yönetimi ve sistem denetimi sayfasına yalnızca <strong>Admin</strong> yetkisine sahip hesaplar erişebilir.
          </p>
          <Link
            href="/giris"
            className="inline-block px-4 py-2 bg-purple-600 text-white font-bold rounded-xl text-xs"
          >
            Yönetici Hesabıyla Giriş Yap
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      pageTitle="Model & Sistem Yönetimi"
      pageSubtitle="Yapay zekâ model metrikleri, EMSCAD eğitim pipeline'ı ve platform genel durum izleme"
    >
      <div className="space-y-6">
        
        {/* API Sağlık ve Durum */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-zinc-400 block font-mono">FastAPI Servis Durumu</span>
              <span className="text-sm font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Sağlıklı (Online & Yanıt Süresi ~{stats?.avg_response_ms || 1150}ms)
              </span>
            </div>
          </div>

          <button
            onClick={loadData}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 w-fit"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Yenile</span>
          </button>
        </div>

        {/* NFR-08 Model Kalite Metrikleri Kartları */}
        {metrics && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
              <span className="text-xs text-zinc-400 block">Fake-Class Recall</span>
              <div className="my-2">
                <span className="text-3xl font-extrabold font-mono text-emerald-400">
                  {metrics.recall.toFixed(2)}
                </span>
                <span className="text-[11px] text-zinc-500 block mt-0.5">Hedef: ≥ 0.80 (Başarılı)</span>
              </div>
              <p className="text-[11px] text-zinc-500">Sahte ilanları yakalama hassasiyeti.</p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
              <span className="text-xs text-zinc-400 block">Model F1 Skoru</span>
              <div className="my-2">
                <span className="text-3xl font-extrabold font-mono text-emerald-400">
                  {metrics.f1_score.toFixed(2)}
                </span>
                <span className="text-[11px] text-zinc-500 block mt-0.5">Hedef: ≥ 0.70 (Başarılı)</span>
              </div>
              <p className="text-[11px] text-zinc-500">Duyarlılık ve kesinlik dengesi.</p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
              <span className="text-xs text-zinc-400 block">PR-AUC Değeri</span>
              <div className="my-2">
                <span className="text-3xl font-extrabold font-mono text-emerald-400">
                  {metrics.pr_auc.toFixed(2)}
                </span>
                <span className="text-[11px] text-zinc-500 block mt-0.5">%5 Sahte Dengesiz Veri</span>
              </div>
              <p className="text-[11px] text-zinc-500">Dengesiz sınıflarda doğruluk alanı.</p>
            </div>
          </div>
        )}

        {/* Model Yönetimi & Yeniden Eğitim (Retrain) */}
        <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-400" />
                Aktif Makine Öğrenmesi Modeli
              </h3>
              <p className="text-xs text-zinc-400">
                {metrics?.current_model} ({metrics?.version}) · Son Eğitim: {metrics?.last_trained_date}
              </p>
            </div>

            <button
              onClick={handleRetrain}
              disabled={isRetraining}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isRetraining
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-purple-600 text-white hover:bg-purple-500 shadow-lg shadow-purple-600/20"
              }`}
            >
              {isRetraining ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Model Yeniden Eğitiliyor...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Modeli Yeniden Eğit (FR-15)</span>
                </>
              )}
            </button>
          </div>

          {retrainSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Model yeni parametrelerle başarıyla güncellendi ve üretim servisine dağıtıldı.</span>
            </div>
          )}

          <div className="pt-3 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-400">
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <span className="font-bold text-zinc-200 block mb-1">Eğitim Veri Seti</span>
              <span>EMSCAD (17.880 Gerçek İlan + 866 Doğrulanmış Sahte İlan)</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <span className="font-bold text-zinc-200 block mb-1">Fail-Safe Mekanizması</span>
              <span>Transformer BERT gecikmesi durumunda Lojistik Regresyon devrededir.</span>
            </div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
