import { apiClient } from "@/lib/api-client";
import { AuthService } from "@/services/auth.service";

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
    userEmail?: string;
  }): Promise<boolean> {
    const currentUser = AuthService.getCurrentUser();
    const res = await apiClient<any>("/report", {
      method: "POST",
      body: JSON.stringify({
        analysis_id: payload.analysisId,
        posting_snippet: payload.postingSnippet,
        reason: payload.reason,
        user_id: payload.userId || currentUser?.id,
        user_email: payload.userEmail || currentUser?.email,
      }),
    });
    return !!res?.success;
  },
};

export const ModerationService = {
  async getReports(): Promise<ReportItem[]> {
    const res = await apiClient<any>("/reports");
    if (res && Array.isArray(res.reports)) {
      return res.reports.map((r: any) => ({
        id: r.id,
        analysis_id: r.analysis_id,
        posting_snippet: r.snippet || r.posting_snippet,
        reason: r.reason,
        reported_by: r.reported_by || "Kayıtlı Kullanıcı",
        status: r.status,
        timestamp: r.timestamp || "Bugün",
        notes: r.notes,
      }));
    }
    return [];
  },

  async updateStatus(reportId: string, status: "Approved" | "Rejected", notes?: string): Promise<boolean> {
    const res = await apiClient<any>(`/reports/${encodeURIComponent(reportId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status, notes }),
    });
    return !!res?.success;
  },
};
