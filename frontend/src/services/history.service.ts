import { AnalysisResultData, AnalysisWarning } from "@/mocks/demo-data";
import { AuthService } from "@/services/auth.service";
import { CONFIG } from "@/lib/config";

const HISTORY_KEY_PREFIX = "ilankontrol_history_user_";

function normalizeToHundredScale(score: number): number {
  if (typeof score !== "number" || Number.isNaN(score)) return 0;
  // Eğer eski 0-10 ondalıklı bir kayıt varsa (örn. 8.8) 0-100 ölçeğine (88) dönüştür
  const normalized = score > 0 && score <= 10 && !Number.isInteger(score) ? score * 10 : score;
  return Math.max(0, Math.min(100, Math.round(normalized)));
}

function normalizeRecord(item: AnalysisResultData): AnalysisResultData {
  const riskScore = normalizeToHundredScale(item.risk_score);
  const riskLevel: "low" | "medium" | "high" =
    riskScore >= 70 ? "high" : riskScore >= 40 ? "medium" : "low";
  const riskLabelTr: "Düşük Risk" | "Orta Risk" | "Yüksek Risk" =
    riskScore >= 70 ? "Yüksek Risk" : riskScore >= 40 ? "Orta Risk" : "Düşük Risk";

  return {
    ...item,
    risk_score: riskScore,
    risk_level: riskLevel,
    risk_label_tr: riskLabelTr,
    rule_score: normalizeToHundredScale(item.rule_score),
    ml_score: normalizeToHundredScale(item.ml_score),
    bert_score:
      typeof item.bert_score === "number"
        ? normalizeToHundredScale(item.bert_score)
        : undefined,
  };
}

function mapServerItemToAnalysis(raw: any): AnalysisResultData {
  const explanation = raw.explanation || {};
  const rawWarnings = explanation.warnings || explanation.reasons || [];
  const warnings: AnalysisWarning[] = Array.isArray(rawWarnings)
    ? rawWarnings.map((w: any) => ({
        code: w.code || w.id?.toUpperCase() || "WARNING",
        title: w.title || "Risk Uyarısı",
        severity:
          w.severity || (w.type === "danger" ? "high" : w.type === "warning" ? "medium" : "low"),
        description: w.description || "",
        evidence: w.evidence,
        recommendation:
          w.recommendation || "Başvurmadan önce kurumun resmi kanallarını teyit ediniz.",
      }))
    : [];

  return normalizeRecord({
    id: String(raw.id),
    job_title: raw.job_title || "İncelenen İş İlanı",
    company_name: raw.company_name || "Belirtilmemiş",
    source_url: raw.source_url || undefined,
    risk_score: Number(raw.final_score ?? 0),
    risk_level: "low",
    risk_label_tr: "Düşük Risk",
    warnings,
    company_verification: raw.company_verification || undefined,
    rule_score: Number(raw.rule_score ?? raw.final_score ?? 0),
    ml_score: Number(raw.ml_score ?? raw.final_score ?? 0),
    bert_score: raw.bert_score !== undefined && raw.bert_score !== null ? Number(raw.bert_score) : undefined,
    model_version: explanation.model_version || "Otonom AI Web Doğrulayıcı",
    analyzed_at: raw.created_at || "",
    posting_text: raw.text || "",
    is_mock: false,
  });
}

export const HistoryService = {
  getStorageKey(): string {
    const user = AuthService.getCurrentUser();
    const identifier = user?.email
      ? user.email.trim().toLowerCase()
      : user?.id
      ? String(user.id).trim().toLowerCase()
      : "guest";
    return `${HISTORY_KEY_PREFIX}${identifier}`;
  },

  getAnalyses(): AnalysisResultData[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(this.getStorageKey());
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map(normalizeRecord);
        }
      }
    } catch (e) {
      console.warn("History parse error:", e);
    }
    return [];
  },

  writeLocalCache(items: AnalysisResultData[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(items.slice(0, 50)));
    } catch (e) {
      console.warn("History cache write error:", e);
    }
  },

  saveAnalysis(res: AnalysisResultData, skipServerSync = false): void {
    if (typeof window === "undefined") return;
    const normalized = normalizeRecord(res);
    const existing = this.getAnalyses();
    const updated = [
      normalized,
      ...existing.filter((item) => item.id !== normalized.id),
    ].slice(0, 50);
    this.writeLocalCache(updated);

    // Tüm cihazlarda (APK, Windows, Web) aynı geçmişin görünmesi için arka planda sunucuya kaydet
    if (!skipServerSync) {
      void this.syncAnalysisToServer(normalized);
    }
  },

  async syncAnalysisToServer(res: AnalysisResultData): Promise<boolean> {
    if (typeof window === "undefined") return false;
    const user = AuthService.getCurrentUser();
    if (!user || (!user.id && !user.email)) return false;

    const normalized = normalizeRecord(res);
    const riskLabel =
      normalized.risk_level === "high"
        ? "High"
        : normalized.risk_level === "medium"
        ? "Medium"
        : "Low";

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: normalized.id,
          user_id: user.id,
          user_email: user.email,
          job_title: normalized.job_title,
          company_name: normalized.company_name,
          source_url: normalized.source_url,
          posting_text: normalized.posting_text || "",
          rule_score: normalized.rule_score,
          ml_score: normalized.ml_score,
          bert_score: normalized.bert_score,
          final_score: normalized.risk_score,
          risk_label: riskLabel,
          company_verification: normalized.company_verification,
          warnings: normalized.warnings,
          model_version: normalized.model_version,
        }),
        signal: AbortSignal.timeout(55000),
      });
      return response.ok;
    } catch (e) {
      console.warn("History server sync failed (local copy kept):", e);
      return false;
    }
  },

  async fetchAnalysesFromServer(): Promise<AnalysisResultData[]> {
    const localItems = this.getAnalyses();
    if (typeof window === "undefined") return localItems;

    const user = AuthService.getCurrentUser();
    if (!user || (!user.id && !user.email)) {
      return localItems;
    }

    try {
      const params = new URLSearchParams();
      if (user.id) params.set("user_id", user.id);
      if (user.email) params.set("user_email", user.email);
      params.set("limit", "50");

      const res = await fetch(`${CONFIG.API_BASE_URL}/history?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(55000),
      });
      if (!res.ok) return localItems;

      const data = await res.json();
      const serverItems: AnalysisResultData[] = Array.isArray(data?.items)
        ? data.items.map(mapServerItemToAnalysis)
        : [];

      const serverIds = new Set(serverItems.map((item) => item.id));

      // Bu cihazda daha önce sadece localStorage'a yazılmış kayıtlar varsa sunucuya otomatik taşı
      const unsyncedLocal = localItems.filter((item) => !serverIds.has(item.id) && !item.is_mock);
      for (const localItem of unsyncedLocal) {
        void this.syncAnalysisToServer(localItem);
      }

      // Sunucu kayıtları + henüz yüklenmemiş yerel kayıtları birleştir (sunucu öncelikli)
      const merged = [...unsyncedLocal, ...serverItems].slice(0, 50);
      this.writeLocalCache(merged);
      return merged;
    } catch (e) {
      console.warn("History fetch from server failed (showing local cache):", e);
      return localItems;
    }
  },

  getAnalysisById(id: string): AnalysisResultData | null {
    const list = this.getAnalyses();
    return list.find((item) => item.id === id) || null;
  },

  deleteAnalysis(id: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      const list = this.getAnalyses();
      const filtered = list.filter((item) => item.id !== id);
      this.writeLocalCache(filtered);
      return true;
    } catch {
      return false;
    }
  },

  async deleteAnalysisFromServer(id: string): Promise<boolean> {
    this.deleteAnalysis(id);
    if (typeof window === "undefined") return false;

    const user = AuthService.getCurrentUser();
    if (!user || (!user.id && !user.email)) return true;

    try {
      const params = new URLSearchParams();
      if (user.id) params.set("user_id", user.id);
      if (user.email) params.set("user_email", user.email);

      const res = await fetch(
        `${CONFIG.API_BASE_URL}/history/${encodeURIComponent(id)}?${params.toString()}`,
        {
          method: "DELETE",
          signal: AbortSignal.timeout(55000),
        }
      );
      return res.ok;
    } catch (e) {
      console.warn("History server delete failed:", e);
      return false;
    }
  },

  clearAll(): boolean {
    if (typeof window === "undefined") return false;
    try {
      localStorage.removeItem(this.getStorageKey());
      return true;
    } catch {
      return false;
    }
  },
};
