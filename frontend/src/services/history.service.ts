import { AnalysisResultData } from "@/mocks/demo-data";

export const HistoryService = {
  getAnalyses(): AnalysisResultData[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("ilankontrol_history");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("History parse error:", e);
    }
    return [];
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
      localStorage.setItem("ilankontrol_history", JSON.stringify(filtered));
      return true;
    } catch {
      return false;
    }
  },

  clearAll(): boolean {
    if (typeof window === "undefined") return false;
    try {
      localStorage.removeItem("ilankontrol_history");
      return true;
    } catch {
      return false;
    }
  },
};
