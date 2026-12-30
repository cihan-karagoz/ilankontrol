import { AnalysisResultData } from "@/mocks/demo-data";
import { AuthService } from "@/services/auth.service";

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

  saveAnalysis(res: AnalysisResultData): void {
    if (typeof window === "undefined") return;
    try {
      const key = this.getStorageKey();
      const normalized = normalizeRecord(res);
      const existing = this.getAnalyses();
      const updated = [
        normalized,
        ...existing.filter((item) => item.id !== normalized.id),
      ].slice(0, 50);
      localStorage.setItem(key, JSON.stringify(updated));
    } catch (e) {
      console.warn("History save error:", e);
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
      localStorage.setItem(this.getStorageKey(), JSON.stringify(filtered));
      return true;
    } catch {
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
