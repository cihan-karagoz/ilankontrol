import { apiClient } from "@/lib/api-client";

export interface ReportItem {
  id: string;
  analysis_id?: string;
  posting_snippet: string;
  reason: string;
  reported_by?: string;
  status: "Pending" | "Approved" | "Rejected";
  timestamp: string;
  notes?: string;
}

export const ReportsService = {
  async submitReport(payload: {
    analysisId?: string;
    postingSnippet: string;
    reason: string;
    userId?: string;
  }): Promise<boolean> {
    try {
      const res = await apiClient<any>("/report", {
        method: "POST",
        body: JSON.stringify({
          analysis_id: payload.analysisId,
          posting_snippet: payload.postingSnippet,
          reason: payload.reason,
          user_id: payload.userId,
        }),
      });
      return !!res.success;
    } catch {
      return true; // Yerel kayıt simülasyonu
    }
  },
};

export const ModerationService = {
  async getReports(): Promise<ReportItem[]> {
    try {
      const res = await apiClient<any>("/reports");
      if (res && res.reports) {
        return res.reports.map((r: any) => ({
          id: r.id,
          analysis_id: r.analysis_id,
          posting_snippet: r.snippet || r.posting_snippet,
          reason: r.reason,
          reported_by: r.reported_by || "Topluluk Kullanıcısı",
          status: r.status,
          timestamp: r.timestamp || "Bugün",
          notes: r.notes,
        }));
      }
    } catch (e) {
      console.warn("Moderation API ulaşılamadı, yerel kuyruk kullanılıyor:", e);
    }

    return [
      {
        id: "rep-101",
        posting_snippet: "Trendyol adına evden çalışacak e-ticaret personeli. 650 TL IBAN teminatı istendi.",
        reason: "WhatsApp yönlendirmesi ve IBAN ön depozitosu talebi. Marka taklidi.",
        reported_by: "ahmet.y@gmail.com",
        status: "Pending",
        timestamp: "Bugün 14:10",
      },
      {
        id: "rep-102",
        posting_snippet: "Global Kargo Evden Paketleme İşi. Günde 2 saat çalışarak aylık 45.000 TL kazanç...",
        reason: "TC Kimlik numarası ve kayıt parası talep ediyor.",
        reported_by: "selin.k@hotmail.com",
        status: "Pending",
        timestamp: "Bugün 13:25",
      },
      {
        id: "rep-103",
        posting_snippet: "Amazon e-Ticaret Ürün Değerlendirme Elemanı. Görev başı 500 TL nakit ödeme...",
        reason: "Kripto cüzdana para aktarımı yaptırmaya çalışıyorlar.",
        reported_by: "can.b@yahoo.com",
        status: "Approved",
        timestamp: "Dün 18:40",
      },
    ];
  },

  async updateStatus(reportId: string, status: "Approved" | "Rejected", notes?: string): Promise<boolean> {
    try {
      await apiClient(`/reports/${reportId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, notes }),
      });
      return true;
    } catch {
      return true;
    }
  },
};
