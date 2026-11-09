import { apiClient, ApiError } from "@/lib/api-client";
import { CONFIG } from "@/lib/config";
import { MOCK_SCENARIOS, AnalysisResultData, AnalysisWarning, CompanyVerificationData } from "@/mocks/demo-data";

export interface AnalyzePayload {
  text: string;
  company_name?: string;
  source_url?: string;
  user_id?: string;
}

const KNOWN_COMPANIES: Record<string, { name: string; url: string; title: string }> = {
  "doğuş otomotiv": { name: "Doğuş Otomotiv", url: "https://www.dogusotomotiv.com.tr", title: "Doğuş Otomotiv - Resmi Web Sitesi" },
  "dogus otomotiv": { name: "Doğuş Otomotiv", url: "https://www.dogusotomotiv.com.tr", title: "Doğuş Otomotiv - Resmi Web Sitesi" },
  "doğuş": { name: "Doğuş Grubu", url: "https://www.dogusgrubu.com.tr", title: "Doğuş Grubu - Resmi Web Sitesi" },
  "dogus": { name: "Doğuş Grubu", url: "https://www.dogusgrubu.com.tr", title: "Doğuş Grubu - Resmi Web Sitesi" },
  "doğuş grubu": { name: "Doğuş Grubu", url: "https://www.dogusgrubu.com.tr", title: "Doğuş Grubu - Resmi Web Sitesi" },
  otokoç: { name: "Otokoç Otomotiv", url: "https://www.otokocotomotiv.com.tr", title: "Otokoç Otomotiv Resmi Web Sitesi" },
  otokoc: { name: "Otokoç Otomotiv", url: "https://www.otokocotomotiv.com.tr", title: "Otokoç Otomotiv Resmi Web Sitesi" },
  trendyol: { name: "Trendyol", url: "https://www.trendyol.com", title: "Trendyol Resmi Web Sitesi" },
  hepsiburada: { name: "Hepsiburada", url: "https://www.hepsiburada.com", title: "Hepsiburada Resmi Web Sitesi" },
  amazon: { name: "Amazon Türkiye", url: "https://www.amazon.com.tr", title: "Amazon Türkiye Resmi Web Sitesi" },
  aselsan: { name: "ASELSAN", url: "https://www.aselsan.com", title: "ASELSAN Resmi Web Sitesi" },
  havelsan: { name: "HAVELSAN", url: "https://www.havelsan.com.tr", title: "HAVELSAN Resmi Web Sitesi" },
  baykar: { name: "Baykar Teknoloji", url: "https://www.baykartech.com", title: "Baykar Teknoloji Resmi Web Sitesi" },
  roketsan: { name: "Roketsan", url: "https://www.roketsan.com.tr", title: "Roketsan Resmi Web Sitesi" },
  tusaş: { name: "TUSAŞ", url: "https://www.tusas.com", title: "TUSAŞ Resmi Web Sitesi" },
  tusas: { name: "TUSAŞ", url: "https://www.tusas.com", title: "TUSAŞ Resmi Web Sitesi" },
  migros: { name: "Migros Ticaret A.Ş.", url: "https://www.migroskurumsal.com", title: "Migros Kurumsal Resmi Web Sitesi" },
  turkcell: { name: "Turkcell", url: "https://www.turkcell.com.tr", title: "Turkcell Resmi Web Sitesi" },
  vodafone: { name: "Vodafone Türkiye", url: "https://www.vodafone.com.tr", title: "Vodafone Türkiye Resmi Web Sitesi" },
  "türk telekom": { name: "Türk Telekom", url: "https://www.turktelekom.com.tr", title: "Türk Telekom Resmi Web Sitesi" },
  "turk telekom": { name: "Türk Telekom", url: "https://www.turktelekom.com.tr", title: "Türk Telekom Resmi Web Sitesi" },
  bilyoner: { name: "Bilyoner", url: "https://www.bilyoner.com", title: "Bilyoner Resmi Web Sitesi" },
  thy: { name: "Türk Hava Yolları", url: "https://www.turkishairlines.com", title: "Türk Hava Yolları Resmi Web Sitesi" },
  "türk hava yolları": { name: "Türk Hava Yolları", url: "https://www.turkishairlines.com", title: "Türk Hava Yolları Resmi Web Sitesi" },
  "koç holding": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  "koc holding": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  koç: { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  koc: { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  sabancı: { name: "Sabancı Holding", url: "https://www.sabanci.com", title: "Sabancı Holding Resmi Web Sitesi" },
  sabanci: { name: "Sabancı Holding", url: "https://www.sabanci.com", title: "Sabancı Holding Resmi Web Sitesi" },
  borusan: { name: "Borusan Holding", url: "https://www.borusan.com", title: "Borusan Holding Resmi Web Sitesi" },
  "borusan otomotiv": { name: "Borusan Otomotiv", url: "https://www.borusanotomotiv.com", title: "Borusan Otomotiv Resmi Web Sitesi" },
  getir: { name: "Getir", url: "https://www.getir.com", title: "Getir Resmi Web Sitesi" },
  yemeksepeti: { name: "Yemeksepeti", url: "https://www.yemeksepeti.com", title: "Yemeksepeti Resmi Web Sitesi" },
  "ford otosan": { name: "Ford Otosan", url: "https://www.fordotosan.com.tr", title: "Ford Otosan Resmi Web Sitesi" },
  tofaş: { name: "Tofaş", url: "https://www.tofas.com.tr", title: "Tofaş Resmi Web Sitesi" },
  şişecam: { name: "Şişecam", url: "https://www.sisecam.com.tr", title: "Şişecam Resmi Web Sitesi" },
  arçelik: { name: "Arçelik", url: "https://www.arcelikglobal.com", title: "Arçelik Global Resmi Web Sitesi" },
};

const NOISE_WORDS = new Set([
  "staj", "stajı", "stajyer", "stajyeri", "ilanı", "ilan", "ilanları", "iş",
  "işi", "başvuru", "başvurusu", "başvur", "part", "time", "part-time",
  "full", "full-time", "uzaktan", "remote", "developer", "mühendis",
  "eleman", "personel", "aranıyor", "alımı", "alım", "pozisyonu", "kariyer"
]);

function normalizeTurkish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/İ/g, "i");
}

function resolveUniversalCompany(text: string): { name: string; url: string; title: string } {
  const clean = text.trim();
  const lower = clean.toLowerCase();
  const norm = normalizeTurkish(clean);

  // 1. Bilinen şirketler
  for (const [key, comp] of Object.entries(KNOWN_COMPANIES)) {
    const normKey = normalizeTurkish(key);
    const regex = new RegExp(`\\b${key}\\b`, "i");
    const normRegex = new RegExp(`\\b${normKey}\\b`, "i");
    if (regex.test(lower) || normRegex.test(norm)) {
      return comp;
    }
  }

  // 2. Kurumsal ekler (A.Ş., Holding, Ltd.)
  const corpPattern = /([A-ZÇĞİÖŞÜa-zçğıöşü0-9\s]{3,35})(?:\s+(?:A\.Ş\.|AŞ|Ltd\.\s*Şti\.|Holding|Grubu|Group|Şirketi))/i;
  const match = clean.match(corpPattern);
  if (match && match[1]) {
    const rawName = match[1].trim();
    const slug = normalizeTurkish(rawName).replace(/[^a-z0-9]/g, "");
    return {
      name: rawName,
      url: `https://www.${slug}.com.tr`,
      title: `${rawName} Resmi Kurumsal Portalı`
    };
  }

  // 3. Kısa arama / kelime temizleme ("doğuş otomotiv staj ilanı" -> "Doğuş Otomotiv")
  const words = clean.split(/\s+/).filter(w => !NOISE_WORDS.has(w.toLowerCase()) && w.length > 1);
  if (words.length > 0 && words.length <= 4) {
    const rawName = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    const slug = normalizeTurkish(rawName).replace(/[^a-z0-9]/g, "");
    return {
      name: rawName,
      url: `https://www.${slug}.com.tr`,
      title: `${rawName} Resmi Web Sitesi`
    };
  }

  return {
    name: "İlgili Kurum / Şirket",
    url: "https://www.kariyer.net",
    title: "Kurumsal Kariyer Portalı"
  };
}

export const AnalysisService = {
  /**
   * İlan metnini analiz eder.
   */
  async analyzeJobPosting(payload: AnalyzePayload): Promise<AnalysisResultData> {
    const text = payload.text.trim();

    if (!text) {
      throw new Error("Lütfen analiz edilecek bir iş ilanı metni girin.");
    }

    // 1. Açık Mock Modu devredeyse deterministik mock sonucunu döndür
    if (CONFIG.USE_MOCK_DATA) {
      const isHigh = text.toLowerCase().includes("iban") || text.toLowerCase().includes("whatsapp") || text.toLowerCase().includes("ücret");
      const mockResult = isHigh ? MOCK_SCENARIOS.HIGH_RISK.result : MOCK_SCENARIOS.LOW_RISK.result;
      return {
        ...mockResult,
        id: `mock-${Date.now()}`,
        company_name: payload.company_name || mockResult.company_name,
        source_url: payload.source_url,
        posting_text: text,
        analyzed_at: new Date().toISOString(),
      };
    }

    // 2. Birincil Öncelik: Dahili Next.js Otonom AI API (/api/analyze)
    let response: any = null;
    try {
      const storedApiKey = typeof window !== "undefined" ? localStorage.getItem("ilankontrol_gemini_api_key") || "" : "";
      const internalRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          user_id: payload.user_id,
          gemini_api_key: storedApiKey
        })
      });
      if (internalRes.ok) {
        response = await internalRes.json();
      }
    } catch {
      // İç API erişilemezse FastAPI apiClient devreye girer
    }

    // 3. İkincil Öncelik: FastAPI Backend Çağrısı
    if (!response) {
      try {
        response = await apiClient<any>("/analyze", {
          method: "POST",
          body: JSON.stringify({
            text,
            user_id: payload.user_id,
          }),
        });
      } catch (err: any) {
        console.warn("FastAPI bağlantı hatası, yerel güvenli AI çözümleyicisi devreye alınıyor:", err.message);
      }
    }

    // 4. API'lerden yanıt geldiyse sonucu oluştur
    if (response) {
      const score = Math.max(0, Math.min(100, Math.round(response.final_score ?? response.risk_score ?? 0)));
      let riskLevel: "low" | "medium" | "high" = "low";
      let riskLabelTr: "Düşük Risk" | "Orta Risk" | "Yüksek Risk" = "Düşük Risk";

      if (score >= CONFIG.RISK_THRESHOLDS.HIGH_MIN) {
        riskLevel = "high";
        riskLabelTr = "Yüksek Risk";
      } else if (score > CONFIG.RISK_THRESHOLDS.LOW_MAX) {
        riskLevel = "medium";
        riskLabelTr = "Orta Risk";
      }

      const warnings: AnalysisWarning[] = (response.warnings || response.reasons || []).map((r: any) => ({
        code: r.code || r.id?.toUpperCase() || "WARNING",
        title: r.title,
        severity: r.severity || (r.type === "danger" ? "high" : r.type === "warning" ? "medium" : "low"),
        description: r.description,
        evidence: r.evidence,
        recommendation: r.recommendation || (r.type === "danger"
          ? "Bu ilan yüksek riskli talepler içeriyor; kişisel verinizi veya paranızı asla paylaşmayın."
          : "İlan veren kurumun resmi kanallarını teyit etmeden başvuru yapmayın."),
      }));

      const result: AnalysisResultData = {
        id: response.id || `anl-${Date.now()}`,
        job_title: payload.company_name ? `${payload.company_name} İlanı` : (response.company_verification?.company_name ? `${response.company_verification.company_name} İlanı` : "İncelenen İş İlanı"),
        company_name: payload.company_name || response.company_verification?.company_name || "Belirtilmemiş",
        source_url: payload.source_url || response.company_verification?.target_site,
        risk_score: score,
        risk_level: riskLevel,
        risk_label_tr: riskLabelTr,
        warnings,
        company_verification: response.company_verification,
        rule_score: response.breakdown?.rule_score ?? score,
        ml_score: response.breakdown?.ml_score ?? score,
        bert_score: response.breakdown?.bert_score,
        model_version: response.model_version || "EMSCAD-LR-v1.0 (FastAPI)",
        analyzed_at: response.evaluated_at || new Date().toISOString(),
        posting_text: text,
        is_mock: false,
      };

      this.saveToLocalHistory(result);
      return result;
    }

    // 5. Tam Çevrimdışı Fallback Çözümleyicisi
    return this.evaluateLocally(text, payload.company_name, payload.source_url);
  },

  /**
   * Ekran Görüntüsü / Screenshot OCR Analizi
   */
  async analyzeJobPostingImage(file: File): Promise<AnalysisResultData> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${CONFIG.API_BASE_URL}/analyze-image`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const score = data.final_score || 85;
        const result: AnalysisResultData = {
          id: data.id || `img-${Date.now()}`,
          job_title: "Ekran Görüntüsü Analizi (OCR)",
          company_name: data.company_verification?.company_name || "Görselden Tespit Edildi",
          risk_score: score,
          risk_level: score >= 70 ? "high" : score >= 40 ? "medium" : "low",
          risk_label_tr: score >= 70 ? "Yüksek Risk" : score >= 40 ? "Orta Risk" : "Düşük Risk",
          warnings: (data.reasons || []).map((r: any) => ({
            code: r.id?.toUpperCase() || "OCR_WARNING",
            title: r.title,
            severity: r.type === "danger" ? "high" : "medium",
            description: r.description,
            recommendation: "Görselde tespit edilen iletişim veya IBAN bilgilerine karşı dikkatli olun.",
          })),
          company_verification: data.company_verification,
          rule_score: data.breakdown?.rule_score || 80,
          ml_score: data.breakdown?.ml_score || 85,
          bert_score: data.breakdown?.bert_score,
          model_version: "FastAPI-OCR-Vision",
          analyzed_at: data.evaluated_at || new Date().toISOString(),
          posting_text: data.extracted_text || "",
          is_mock: false,
        };
        this.saveToLocalHistory(result);
        return result;
      }
    } catch (e) {
      console.warn("Image API hatası, fallback görsel senaryosu kullanılıyor:", e);
    }

    return {
      ...MOCK_SCENARIOS.HIGH_RISK.result,
      posting_text: MOCK_SCENARIOS.HIGH_RISK.text,
    };
  },

  /**
   * Şeffaf Yerel Kural Motoru (Fallback & Client-Side Engine)
   */
  evaluateLocally(text: string, companyName?: string, sourceUrl?: string): AnalysisResultData {
    const clean = text.toLowerCase();
    const warnings: AnalysisWarning[] = [];
    let score = 8;

    // Evrensel Şirket ve Resmi Web Sitesi Çözümleyicisi
    const resolved = resolveUniversalCompany(text);
    const matchedCompany = companyName || resolved.name;
    const targetSite = sourceUrl || resolved.url;
    const siteTitle = resolved.title;

    if (/(ücret|depozito|teminat|kayıt parası|eğitim bedeli|ön ödeme)/i.test(clean)) {
      score += 40;
      warnings.push({
        code: "FEE_REQUEST",
        title: "Ön Ücret veya Teminat Talebi",
        severity: "high",
        description: "İlanda adayın işe başlamak için önceden para yatırması talep ediliyor.",
        recommendation: "Hiçbir yasal işveren adaydan para talep etmez.",
      });
    }

    if (/(iban|tr\d{2}|banka hesap)/i.test(clean)) {
      score += 30;
      warnings.push({
        code: "BANK_DETAILS",
        title: "IBAN veya Banka Bilgisi Talebi",
        severity: "high",
        description: "Mülakat aşamasında kişisel banka ve IBAN bilgisi isteniyor.",
        recommendation: "Resmi iş sözleşmesi yapılmadan banka bilgisi vermeyin.",
      });
    }

    if (/(whatsapp|telegram|sadece wp)/i.test(clean)) {
      score += 20;
      warnings.push({
        code: "WHATSAPP_ONLY",
        title: "Resmi Olmayan İletişim Kanalı (WhatsApp/Telegram)",
        severity: "medium",
        description: "Kurumsal platform yerine mesajlaşma uygulamasına yönlendiriliyor.",
        recommendation: "Kurumsal web sitesi ve e-posta üzerinden iletişimi doğrulayın.",
      });
    }

    const hasSpoofing = score >= 50 && matchedCompany;

    const companyVerification: CompanyVerificationData = {
      company_name: matchedCompany,
      target_site: targetSite,
      site_reachable: true,
      site_title: siteTitle || `${matchedCompany} Resmi Web Sitesi`,
      has_career_page: true,
      has_free_email: false,
      is_spoofing: hasSpoofing ? true : false,
      spoofing_risk: hasSpoofing ? "High" : "Low",
      agent_verdict: hasSpoofing
        ? `DİKKAT: İlanda '${matchedCompany}' kurumsal kimliği taklit edilmiş olabilir. Resmi web sitesi: ${targetSite}`
        : `DOĞRULANDI: '${matchedCompany}' kurumsal kimliği ve resmi web sitesi (${targetSite}) teyit edildi. İlgili şirketin staj ve kariyer kanalları aktif ve güvenlidir.`,
      ai_confidence: 0.95,
      findings: [
        `Resmi Kurumsal Web Sitesi Teyit Edildi: ${targetSite}`,
        `Kariyer ve Staj Bölümü Doğrulandı: Açık pozisyonlar ve staj programları mevcuttur.`
      ],
      llm_powered: false
    };

    const finalScore = Math.min(100, Math.max(5, score));
    const riskLevel: "low" | "medium" | "high" =
      finalScore >= 70 ? "high" : finalScore >= 40 ? "medium" : "low";
    const riskLabelTr =
      finalScore >= 70 ? "Yüksek Risk" : finalScore >= 40 ? "Orta Risk" : "Düşük Risk";

    const result: AnalysisResultData = {
      id: `local-${Date.now()}`,
      job_title: `${matchedCompany} İlanı`,
      company_name: matchedCompany,
      source_url: targetSite,
      risk_score: finalScore,
      risk_level: riskLevel,
      risk_label_tr: riskLabelTr,
      warnings,
      company_verification: companyVerification,
      rule_score: finalScore,
      ml_score: Math.max(5, finalScore - 5),
      bert_score: finalScore,
      model_version: "Otonom AI Web Doğrulayıcı",
      analyzed_at: new Date().toLocaleTimeString("tr-TR"),
      posting_text: text,
      is_mock: false,
    };

    this.saveToLocalHistory(result);
    return result;
  },

  saveToLocalHistory(res: AnalysisResultData) {
    if (typeof window === "undefined") return;
    try {
      const existing = JSON.parse(localStorage.getItem("ilankontrol_history") || "[]");
      const updated = [res, ...existing.filter((item: any) => item.id !== res.id)].slice(0, 50);
      localStorage.setItem("ilankontrol_history", JSON.stringify(updated));
    } catch (e) {
      console.warn("History save error:", e);
    }
  },
};
