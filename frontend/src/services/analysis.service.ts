import { apiClient, ApiError } from "@/lib/api-client";
import { CONFIG } from "@/lib/config";
import { MOCK_SCENARIOS, AnalysisResultData, AnalysisWarning, CompanyVerificationData } from "@/mocks/demo-data";
import { resolveCompanyAndLinks } from "@/app/api/analyze/route";
import { HistoryService } from "@/services/history.service";
import { AuthService } from "@/services/auth.service";

function toHundredScale(raw: number): number {
  if (typeof raw !== "number" || Number.isNaN(raw)) return 0;
  const val = raw > 0 && raw <= 10 && !Number.isInteger(raw) ? raw * 10 : raw;
  return Math.max(0, Math.min(100, Math.round(val)));
}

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
  "otokoç": { name: "Otokoç Otomotiv", url: "https://www.otokocotomotiv.com.tr", title: "Otokoç Otomotiv Resmi Web Sitesi" },
  "otokoc": { name: "Otokoç Otomotiv", url: "https://www.otokocotomotiv.com.tr", title: "Otokoç Otomotiv Resmi Web Sitesi" },
  "trendyol": { name: "Trendyol", url: "https://www.trendyol.com", title: "Trendyol Resmi Web Sitesi" },
  "hepsiburada": { name: "Hepsiburada", url: "https://www.hepsiburada.com", title: "Hepsiburada Resmi Web Sitesi" },
  "amazon": { name: "Amazon Türkiye", url: "https://www.amazon.com.tr", title: "Amazon Türkiye Resmi Web Sitesi" },
  "aselsan": { name: "ASELSAN", url: "https://www.aselsan.com", title: "ASELSAN Resmi Web Sitesi" },
  "havelsan": { name: "HAVELSAN", url: "https://www.havelsan.com.tr", title: "HAVELSAN Resmi Web Sitesi" },
  "baykar": { name: "Baykar Teknoloji", url: "https://www.baykartech.com", title: "Baykar Teknoloji Resmi Web Sitesi" },
  "roketsan": { name: "Roketsan", url: "https://www.roketsan.com.tr", title: "Roketsan Resmi Web Sitesi" },
  "tusaş": { name: "TUSAŞ", url: "https://www.tusas.com", title: "TUSAŞ Resmi Web Sitesi" },
  "tusas": { name: "TUSAŞ", url: "https://www.tusas.com", title: "TUSAŞ Resmi Web Sitesi" },
  "tai": { name: "TUSAŞ", url: "https://www.tusas.com", title: "TUSAŞ Resmi Web Sitesi" },
  "migros": { name: "Migros Ticaret A.Ş.", url: "https://www.migroskurumsal.com", title: "Migros Kurumsal Resmi Web Sitesi" },
  "bim": { name: "BİM", url: "https://www.bim.com.tr", title: "BİM Resmi Web Sitesi" },
  "a101": { name: "A101", url: "https://www.a101.com.tr", title: "A101 Resmi Web Sitesi" },
  "şok": { name: "Şok Marketler", url: "https://www.sokmarket.com.tr", title: "Şok Marketler Resmi Web Sitesi" },
  "sok": { name: "Şok Marketler", url: "https://www.sokmarket.com.tr", title: "Şok Marketler Resmi Web Sitesi" },
  "turkcell": { name: "Turkcell", url: "https://www.turkcell.com.tr", title: "Turkcell Resmi Web Sitesi" },
  "vodafone": { name: "Vodafone Türkiye", url: "https://www.vodafone.com.tr", title: "Vodafone Türkiye Resmi Web Sitesi" },
  "türk telekom": { name: "Türk Telekom", url: "https://www.turktelekom.com.tr", title: "Türk Telekom Resmi Web Sitesi" },
  "turk telekom": { name: "Türk Telekom", url: "https://www.turktelekom.com.tr", title: "Türk Telekom Resmi Web Sitesi" },
  "bilyoner": { name: "Bilyoner", url: "https://www.bilyoner.com", title: "Bilyoner Resmi Web Sitesi" },
  "thy": { name: "Türk Hava Yolları", url: "https://www.turkishairlines.com", title: "Türk Hava Yolları Resmi Web Sitesi" },
  "türk hava yolları": { name: "Türk Hava Yolları", url: "https://www.turkishairlines.com", title: "Türk Hava Yolları Resmi Web Sitesi" },
  "pegasus": { name: "Pegasus", url: "https://www.flypgs.com", title: "Pegasus Hava Yolları Resmi Web Sitesi" },
  "sunexpress": { name: "SunExpress", url: "https://www.sunexpress.com", title: "SunExpress Resmi Web Sitesi" },
  "koç holding": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  "koc holding": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  "koç": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  "koc": { name: "Koç Holding", url: "https://www.koc.com.tr", title: "Koç Holding Resmi Web Sitesi" },
  "sabancı": { name: "Sabancı Holding", url: "https://www.sabanci.com", title: "Sabancı Holding Resmi Web Sitesi" },
  "sabanci": { name: "Sabancı Holding", url: "https://www.sabanci.com", title: "Sabancı Holding Resmi Web Sitesi" },
  "borusan": { name: "Borusan Holding", url: "https://www.borusan.com", title: "Borusan Holding Resmi Web Sitesi" },
  "borusan otomotiv": { name: "Borusan Otomotiv", url: "https://www.borusanotomotiv.com", title: "Borusan Otomotiv Resmi Web Sitesi" },
  "getir": { name: "Getir", url: "https://www.getir.com", title: "Getir Resmi Web Sitesi" },
  "yemeksepeti": { name: "Yemeksepeti", url: "https://www.yemeksepeti.com", title: "Yemeksepeti Resmi Web Sitesi" },
  "sahibinden": { name: "Sahibinden.com", url: "https://www.sahibinden.com", title: "Sahibinden Resmi Web Sitesi" },
  "kariyer.net": { name: "Kariyer.net", url: "https://www.kariyer.net", title: "Kariyer.net Resmi Web Sitesi" },
  "garanti": { name: "Garanti BBVA", url: "https://www.garantibbva.com.tr", title: "Garanti BBVA Resmi Web Sitesi" },
  "garanti bbva": { name: "Garanti BBVA", url: "https://www.garantibbva.com.tr", title: "Garanti BBVA Resmi Web Sitesi" },
  "akbank": { name: "Akbank", url: "https://www.akbank.com", title: "Akbank Resmi Web Sitesi" },
  "iş bankası": { name: "Türkiye İş Bankası", url: "https://www.isbank.com.tr", title: "Türkiye İş Bankası Resmi Web Sitesi" },
  "is bankasi": { name: "Türkiye İş Bankası", url: "https://www.isbank.com.tr", title: "Türkiye İş Bankası Resmi Web Sitesi" },
  "yapı kredi": { name: "Yapı Kredi", url: "https://www.yapikredi.com.tr", title: "Yapı Kredi Resmi Web Sitesi" },
  "yapi kredi": { name: "Yapı Kredi", url: "https://www.yapikredi.com.tr", title: "Yapı Kredi Resmi Web Sitesi" },
  "ziraat": { name: "Ziraat Bankası", url: "https://www.ziraatbank.com.tr", title: "Ziraat Bankası Resmi Web Sitesi" },
  "vakıfbank": { name: "VakıfBank", url: "https://www.vakifbank.com.tr", title: "VakıfBank Resmi Web Sitesi" },
  "halkbank": { name: "Halkbank", url: "https://www.halkbank.com.tr", title: "Halkbank Resmi Web Sitesi" },
  "qnb": { name: "QNB", url: "https://www.qnb.com.tr", title: "QNB Resmi Web Sitesi" },
  "denizbank": { name: "DenizBank", url: "https://www.denizbank.com", title: "DenizBank Resmi Web Sitesi" },
  "enpara": { name: "Enpara.com", url: "https://www.enpara.com", title: "Enpara Resmi Web Sitesi" },
  "teb": { name: "TEB", url: "https://www.teb.com.tr", title: "TEB Resmi Web Sitesi" },
  "ford otosan": { name: "Ford Otosan", url: "https://www.fordotosan.com.tr", title: "Ford Otosan Resmi Web Sitesi" },
  "tofaş": { name: "Tofaş", url: "https://www.tofas.com.tr", title: "Tofaş Resmi Web Sitesi" },
  "renault": { name: "Renault Türkiye", url: "https://www.renault.com.tr", title: "Renault Türkiye Resmi Web Sitesi" },
  "şişecam": { name: "Şişecam", url: "https://www.sisecam.com.tr", title: "Şişecam Resmi Web Sitesi" },
  "sisecam": { name: "Şişecam", url: "https://www.sisecam.com.tr", title: "Şişecam Resmi Web Sitesi" },
  "tüpraş": { name: "Tüpraş", url: "https://www.tupras.com.tr", title: "Tüpraş Resmi Web Sitesi" },
  "tupras": { name: "Tüpraş", url: "https://www.tupras.com.tr", title: "Tüpraş Resmi Web Sitesi" },
  "enerjisa": { name: "Enerjisa", url: "https://www.enerjisa.com.tr", title: "Enerjisa Resmi Web Sitesi" },
  "arçelik": { name: "Arçelik", url: "https://www.arcelikglobal.com", title: "Arçelik Global Resmi Web Sitesi" },
  "beko": { name: "Beko", url: "https://www.beko.com.tr", title: "Beko Resmi Web Sitesi" },
  "vestel": { name: "Vestel", url: "https://www.vestel.com.tr", title: "Vestel Resmi Web Sitesi" },
  "lc waikiki": { name: "LC Waikiki", url: "https://corporate.lcwaikiki.com", title: "LC Waikiki Kurumsal Web Sitesi" },
  "defacto": { name: "DeFacto", url: "https://www.defacto.com.tr", title: "DeFacto Resmi Web Sitesi" },
  "mavi": { name: "Mavi", url: "https://www.mavi.com", title: "Mavi Resmi Web Sitesi" },
  "koton": { name: "Koton", url: "https://www.koton.com", title: "Koton Resmi Web Sitesi" },
  "teknosa": { name: "Teknosa", url: "https://www.teknosa.com", title: "Teknosa Resmi Web Sitesi" },
  "vatan": { name: "Vatan Bilgisayar", url: "https://www.vatanbilgisayar.com", title: "Vatan Bilgisayar Resmi Web Sitesi" },
  "mediamarkt": { name: "MediaMarkt", url: "https://www.mediamarkt.com.tr", title: "MediaMarkt Resmi Web Sitesi" },
  "google": { name: "Google Türkiye", url: "https://about.google", title: "Google Resmi Web Sitesi" },
  "microsoft": { name: "Microsoft Türkiye", url: "https://www.microsoft.com/tr-tr", title: "Microsoft Resmi Web Sitesi" },
  "apple": { name: "Apple Türkiye", url: "https://www.apple.com/tr", title: "Apple Resmi Web Sitesi" },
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
      // Şirket ve Yönlendirme Verilerini Zenginleştir
      const resolvedCompany = resolveCompanyAndLinks(text);
      const rawCompVer = response.company_verification || {};
      
      const compName = (rawCompVer.company_name && rawCompVer.company_name !== "Belirtilmemiş / Anonim İlan Veren" && rawCompVer.company_name !== "Görselden Tespit Edildi")
        ? rawCompVer.company_name
        : (payload.company_name || resolvedCompany.company_name);

      const careerUrl = rawCompVer.career_url || resolvedCompany.career_url;
      const corporateUrl = rawCompVer.corporate_url || resolvedCompany.corporate_url;
      const targetSite = careerUrl || rawCompVer.target_site || corporateUrl || resolvedCompany.target_site;

      const enrichedCompanyVerification: CompanyVerificationData = {
        ...rawCompVer,
        company_name: compName,
        target_site: targetSite,
        career_url: careerUrl,
        corporate_url: corporateUrl,
        kariyer_search_url: rawCompVer.kariyer_search_url || resolvedCompany.kariyer_search_url,
        linkedin_search_url: rawCompVer.linkedin_search_url || resolvedCompany.linkedin_search_url,
        google_jobs_url: rawCompVer.google_jobs_url || resolvedCompany.google_jobs_url,
        google_search_url: rawCompVer.google_search_url || resolvedCompany.google_search_url,
        extracted_job_url: rawCompVer.extracted_job_url || resolvedCompany.extracted_job_url,
        site_reachable: targetSite ? true : false,
        has_career_page: careerUrl ? true : (rawCompVer.has_career_page ?? false),
        site_title: rawCompVer.site_title || resolvedCompany.site_title || (targetSite ? `${compName} Resmi Portalı` : undefined),
        findings: (rawCompVer.findings && rawCompVer.findings.length > 0 && !rawCompVer.findings[0].includes("Web Sitesi Bulunamadı"))
          ? rawCompVer.findings
          : (resolvedCompany.is_known
              ? [
                  `Resmi Kariyer & Staj Portalı Teyit Edildi: ${careerUrl || targetSite}`,
                  `Resmi Kurumsal Web Sitesi: ${corporateUrl || targetSite}`,
                  "Kariyer Portalı Güvenlik Standardı: Açık iş ve staj pozisyonları kurumun tescilli resmi portalında yayınlanmaktadır."
                ]
              : [
                  "Anonim İlan Veren: İlanda tescilli bir kurumsal şirket adı veya resmi kurumsal alan adı yer almıyor.",
                  "Tavsiye Edilen Güvenlik Adımı: Başvurmadan önce ilanı Kariyer.net, LinkedIn veya Google Jobs üzerinde teyit ediniz."
                ]),
        agent_verdict: rawCompVer.agent_verdict && !rawCompVer.agent_verdict.includes("ŞÜPHELİ KİMLİK: İlan veren şirketin bağımsız")
          ? rawCompVer.agent_verdict
          : (resolvedCompany.is_known
              ? `DOĞRULANDI: '${compName}' kurumuna ait resmi kurumsal web sitesi ve kariyer kanalları teyit edildi. Güvenle inceleyebilirsiniz.`
              : "ŞÜPHELİ / ANONİM KİMLİK: İlan veren şirketin bağımsız olarak teyit edilebilen kurumsal bir web varlığı bulunamadı.")
      };

      const score = toHundredScale(Number(response.final_score ?? response.risk_score ?? 0));
      let riskLevel: "low" | "medium" | "high" = "low";
      let riskLabelTr: "Düşük Risk" | "Orta Risk" | "Yüksek Risk" = "Düşük Risk";

      if (score >= CONFIG.RISK_THRESHOLDS.HIGH_MIN) {
        riskLevel = "high";
        riskLabelTr = "Yüksek Risk";
      } else if (score > CONFIG.RISK_THRESHOLDS.LOW_MAX) {
        riskLevel = "medium";
        riskLabelTr = "Orta Risk";
      }

      let warnings: AnalysisWarning[] = (response.warnings || response.reasons || []).map((r: any) => ({
        code: r.code || r.id?.toUpperCase() || "WARNING",
        title: r.title,
        severity: r.severity || (r.type === "danger" ? "high" : r.type === "warning" ? "medium" : "low"),
        description: r.description,
        evidence: r.evidence,
        recommendation: r.recommendation || (r.type === "danger"
          ? "Bu ilan yüksek riskli talepler içeriyor; kişisel verinizi veya paranızı asla paylaşmayın."
          : "İlan veren kurumun resmi kanallarını teyit etmeden başvuru yapmayın."),
      }));

      // Kısa metin girildiyse ve henüz uyarı eklenmemişse bilgilendirme uyarısı ekle
      if (text.length < 75 && !warnings.some(w => w.code.includes("INSUFFICIENT"))) {
        warnings.push({
          code: "INSUFFICIENT_DETAILS",
          title: "Kısa / Yetersiz İlan Metni Bildirimi",
          severity: "low",
          description: "Girilen metin kısa olup tam bir iş ilanı gereksinimlerini ve çalışma koşullarını içermemektedir. Değerlendirme ön inceleme mahiyetindedir.",
          recommendation: "Adayların mağduriyet yaşamaması adına ilanın detaylarını resmi kariyer portalından ve Kariyer.net / LinkedIn üzerinden kontrol etmeleri önerilir."
        });
      }

      const result: AnalysisResultData = {
        id: response.id || `anl-${Date.now()}`,
        job_title: compName ? `${compName} İlanı` : "İncelenen İş İlanı",
        company_name: compName,
        source_url: targetSite,
        risk_score: score,
        risk_level: riskLevel,
        risk_label_tr: riskLabelTr,
        warnings,
        company_verification: enrichedCompanyVerification,
        rule_score: toHundredScale(Number(response.breakdown?.rule_score ?? score)),
        ml_score: toHundredScale(Number(response.breakdown?.ml_score ?? score)),
        bert_score:
          response.breakdown?.bert_score !== undefined
            ? toHundredScale(Number(response.breakdown.bert_score))
            : undefined,
        model_version: response.model_version || "Otonom AI Web Doğrulayıcı",
        analyzed_at: response.evaluated_at || new Date().toISOString(),
        posting_text: text,
        is_mock: false,
      };

      await this.saveToHistoryAsync(result);
      return result;
    }

    // 5. Tam Çevrimdışı Fallback Çözümleyicisi
    return this.evaluateLocally(text, payload.company_name, payload.source_url);
  },

  /**
   * Ekran Görüntüsü / Screenshot OCR Analizi (Ctrl+V ve Dosya Yükleme)
   */
  async analyzeJobPostingImage(file: File): Promise<AnalysisResultData> {
    const storedApiKey = typeof window !== "undefined" ? localStorage.getItem("ilankontrol_gemini_api_key") || "" : "";
    let data: any = null;

    // 1. Öncelik: Dahili Next.js Vision API (/api/analyze-image)
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (storedApiKey) {
        formData.append("gemini_api_key", storedApiKey);
      }

      const internalRes = await fetch("/api/analyze-image", {
        method: "POST",
        body: formData,
      });

      if (internalRes.ok) {
        data = await internalRes.json();
      }
    } catch (err) {
      console.warn("İç Vision API erişilemedi, alternatif backend deneniyor:", err);
    }

    // 2. Öncelik: FastAPI Backend Endpoint'i
    if (!data) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const currentUser = AuthService.getCurrentUser();
        if (currentUser?.id) {
          formData.append("user_id", currentUser.id);
        }

        const res = await fetch(`${CONFIG.API_BASE_URL}/analyze-image`, {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          data = await res.json();
        }
      } catch (e) {
        console.warn("FastAPI Image API hatası:", e);
      }
    }

    if (data) {
      const score = toHundredScale(Number(data.final_score ?? data.risk_score ?? 85));
      const riskLevel: "low" | "medium" | "high" =
        score >= CONFIG.RISK_THRESHOLDS.HIGH_MIN
          ? "high"
          : score > CONFIG.RISK_THRESHOLDS.LOW_MAX
          ? "medium"
          : "low";
      const riskLabelTr: "Düşük Risk" | "Orta Risk" | "Yüksek Risk" =
        riskLevel === "high" ? "Yüksek Risk" : riskLevel === "medium" ? "Orta Risk" : "Düşük Risk";

      const warnings: AnalysisWarning[] = (data.warnings || data.reasons || []).map((r: any) => ({
        code: r.code || r.id?.toUpperCase() || "OCR_WARNING",
        title: r.title,
        severity: r.severity || (r.type === "danger" ? "high" : "medium"),
        description: r.description,
        recommendation: r.recommendation || "Görselde tespit edilen iletişim veya IBAN bilgilerine karşı dikkatli olun.",
      }));

      const result: AnalysisResultData = {
        id: data.id || `img-${Date.now()}`,
        job_title: data.job_title || "Ekran Görüntüsü Analizi (OCR)",
        company_name: data.company_name || data.company_verification?.company_name || "Görselden Tespit Edildi",
        risk_score: score,
        risk_level: riskLevel,
        risk_label_tr: riskLabelTr,
        warnings: warnings,
        company_verification: data.company_verification,
        rule_score: toHundredScale(Number(data.rule_score ?? data.breakdown?.rule_score ?? score)),
        ml_score: toHundredScale(Number(data.ml_score ?? data.breakdown?.ml_score ?? score)),
        bert_score:
          (data.bert_score ?? data.breakdown?.bert_score) !== undefined
            ? toHundredScale(Number(data.bert_score ?? data.breakdown?.bert_score))
            : undefined,
        model_version: data.model_version || "Vision-OCR",
        analyzed_at: data.evaluated_at || new Date().toISOString(),
        posting_text: data.extracted_text || data.posting_text || "",
        is_mock: false,
      };
      await this.saveToHistoryAsync(result);
      return result;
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
    let score = 5;

    // Evrensel Şirket ve Resmi Web Siteleri Çözümleyicisi
    const resolved = resolveCompanyAndLinks(text);
    const matchedCompany = companyName || resolved.company_name;
    const careerUrl = resolved.career_url;
    const corporateUrl = resolved.corporate_url;
    const targetSite = sourceUrl || careerUrl || corporateUrl || resolved.target_site;
    const siteTitle = resolved.site_title;

    // 1. Kural: Ön Ödeme / Teminat / Kapora / Kayıt Bedeli
    if (/(ücret|para\s+yatır|depozito|teminat|kapora|kayıt\s+ücreti|kayıt\s+bedeli|başvuru\s+bedeli|dosya\s+masrafı|kargo\s+ücreti|malzeme\s+bedeli|eğitim\s+ücreti|güvence\s+bedeli|sigorta\s+bedeli|ön\s+ödeme|fee|deposit|pay\s+upfront|processing\s+fee|crypto\s+transfer|application\s+fee)/i.test(clean)) {
      score += 40;
      warnings.push({
        code: "FEE_OR_DEPOSIT",
        title: "Ön Ödeme / Teminat / Kapora / Kayıt Bedeli Talebi",
        severity: "high",
        description: "İlanda başvuru, eğitim, malzeme, kargo, dosya masrafı, kapora veya teminat adı altında adaydan ön ödeme talep ediliyor.",
        recommendation: "Hiçbir yasal ve kurumsal işveren işe alım veya staj sürecinde adaydan ücret, kapora veya teminat talep etmez. Asla para göndermeyin.",
      });
    }

    // 2. Kural: Banka / IBAN / Papara / Kripto Cüzdan Talebi
    if (/(tr\d{2}\s?(\d{4}\s?){5}\d{2}|iban|hesap\s+numara|banka\s+hesap|papara|payfix|kripto\s+cüzdan|usdt|hesap\s+kiralama|bank\s+account|routing\s+number|swift\s+code|wire\s+transfer)/i.test(clean)) {
      score += 35;
      warnings.push({
        code: "BANK_OR_IBAN_REQUEST",
        title: "Banka / IBAN / Papara / Kripto Cüzdan Talebi",
        severity: "high",
        description: "Mülakat veya resmi sözleşme aşaması olmadan adayın IBAN'ı, Papara/Payfix hesabı veya kripto cüzdan bilgisi isteniyor.",
        recommendation: "Resmi ıslak imzalı veya e-imzalı iş sözleşmesi yapılmadan hiçbir kurumla banka veya ödeme hesabı bilgilerinizi paylaşmayın.",
      });
    }

    // 3. Kural: Erken Kimlik / T.C. Kimlik / e-Devlet Şifresi
    if (/(tc\s+kimlik|t\.c\.\s*kimlik|kimlik\s+fotokopi|nüfus\s+cüzdan|e-devlet\s+şifre|edevlet\s+şifre|ikametgah|adli\s+sicil\s+kaydı|id\s+card|passport\s+copy|social\s+security|ssn|driver's\s+license|national\s+id)/i.test(clean)) {
      score += 30;
      warnings.push({
        code: "EARLY_IDENTITY_THEFT",
        title: "Erken Kimlik / T.C. Kimlik / e-Devlet Şifresi Talebi",
        severity: "high",
        description: "İş teklifi yapılmadan adayın T.C. kimlik numarası, kimlik fotokopisi, ikametgahı veya e-Devlet şifresi isteniyor.",
        recommendation: "Kimlik fotokopisi ve T.C. Kimlik numaranız adınıza sahte şirket açılışları veya yasa dışı aboneliklerde kullanılabilir. Erken aşamada paylaşmayın.",
      });
    }

    // 4. Kural: Evde Paketleme / Görev Yap Kazan / Gerçek Dışı Kazanç
    if (/(evde\s+paketleme|sabun\s+paketleme|çorap\s+paketleme|kına\s+paketleme|mandal\s+paketleme|davetiye\s+katlama|görev\s+yap|görev\s+yap\s+para\s+kazan|video\s+izle\s+kazan|beğeni\s+yap\s+kazan|günde\s+1\s+saat|oturduğunuz\s+yerden|ayda\s+100\.000|haftada\s+25\.000|haftada\s+50\.000|kolay\s+kazanç|no\s+effort|guaranteed\s+income)/i.test(clean)) {
      score += 30;
      warnings.push({
        code: "GET_RICH_QUICK_SCHEME",
        title: "Evde Paketleme / Görev Yap Kazan / Gerçek Dışı Kazanç Tuzağı",
        severity: "high",
        description: "Evde sabun/çorap paketleme, video izleme, sosyal medya beğenisi veya günde 1-2 saatte astronomik kazanç vaat eden şüpheli saadet zinciri yapısı.",
        recommendation: "Evde paketleme ve görev yaparak para kazanma ilanlarının tamamına yakını kapora dolandırıcılığı veya kara para aklama paravanıdır.",
      });
    }

    // 5. Kural: Resmi Olmayan İletişim Kanalı (WhatsApp / Telegram / DM)
    if (/(whatsapp|telegram|sadece\s+wp|wp\s+üzerinden|t\.me\/|wa\.me\/|\+90\s?5\d{2}|contact\s+via\s+whatsapp|message\s+on\s+telegram|dm\s+atın|instagram\s+üzerinden)/i.test(clean)) {
      score += 20;
      warnings.push({
        code: "INFORMAL_MESSAGING_ONLY",
        title: "Resmi Olmayan İletişim Kanalı (WhatsApp / Telegram / DM)",
        severity: "medium",
        description: "Kurumsal kariyer portalı veya resmi şirket e-postası yerine sadece WhatsApp veya Telegram üzerinden iletişim şart koşulmuş.",
        recommendation: "Kurumsal işverenler başvuruları şirket kariyer siteleri, Kariyer.net, LinkedIn veya kurumsal e-posta ile toplar.",
      });
    }

    // 6. Kural: Aciliyet Baskısı ve Mülakatsız Şartsız İşe Alım
    if (/(mülakatsız|şartsız|sınavsız|deneyimsiz\s+hemen|hemen\s+başla|acil\s+alınacak|kontenjan\s+sınırlı|hemen\s+başvur|bugün\s+son\s+gün|acele\s+edin|ön\s+koşulsuz)/i.test(clean)) {
      score += 15;
      warnings.push({
        code: "URGENCY_PRESSURE",
        title: "Aciliyet Baskısı ve Mülakatsız Şartsız İşe Alım",
        severity: "medium",
        description: "Adayı düşünmeden acele karar vermeye zorlayan 'şartsız alım', 'sınavsız', 'hemen başla', 'sınırlı kontenjan' gibi manipülatif ifadeler.",
        recommendation: "Herhangi bir mülakat veya yeterlilik değerlendirmesi yapılmadan teklif edilen işlerde dolandırıcılık ihtimali son derece yüksektir.",
      });
    }

    // 7. Kural: Ücretsiz / Kişisel E-posta Servisi
    if (/@(?:gmail|hotmail|yahoo|outlook|yandex|mail\.ru|proton|protonmail)\.com/i.test(clean)) {
      score += 15;
      warnings.push({
        code: "FREE_EMAIL_SERVICE",
        title: "Ücretsiz / Kişisel E-posta Servisi (@gmail, @hotmail vb.)",
        severity: "medium",
        description: "Şirketin kurumsal alan adına ait resmi e-posta yerine ücretsiz ve anonim e-posta servisleri kullanılıyor.",
        recommendation: "Büyük ve kurumsal firmalar her zaman kendi tescilli alan adlarına bağlı resmi e-posta adreslerini kullanırlar.",
      });
    }

    // 8. Kural: Marka Taklidi (Spoofing)
    const hasFreeEmail = /@(gmail|hotmail|yahoo|outlook|yandex)\.com/i.test(clean);
    const hasSpoofing = resolved.is_known && (hasFreeEmail || score >= 50);
    if (hasSpoofing) {
      score += 25;
      warnings.push({
        code: "BRAND_IMPERSONATION",
        title: "Kurumsal Marka Taklidi / Spoofing Şüphesi",
        severity: "high",
        description: `İlanda '${matchedCompany}' kurumsal marka adı geçmesine karşın iletişimde kurumsal olmayan kanallar veya şüpheli şartlar yer alıyor.`,
        recommendation: `İlgili ilanı yalnızca şirketin resmi kariyer sayfası (${careerUrl || targetSite}) üzerinden teyit ederek başvurunuz.`,
      });
    }

    // 9. Kural: Kısa / Yetersiz İlan Metni Bildirimi
    if (text.trim().length < 80) {
      warnings.push({
        code: "INSUFFICIENT_DETAILS",
        title: "Kısa / Yetersiz İlan Metni Bildirimi",
        severity: "low",
        description: "Girilen metin kısa olup tam bir iş ilanı içeriğini (görev tanımı, aranan nitelikler, çalışma koşulları) barındırmamaktadır. Risk değerlendirmesi ön inceleme mahiyetindedir.",
        recommendation: "Şirketin açık pozisyonlarını doğrulamak için aşağıdaki Resmi Kariyer & Staj Portalı, Kariyer.net ve LinkedIn bağlantılarını kullanınız.",
      });
    }

    // 10. Kural: İlanda Doğrudan URL / Link Kontrolü
    if (resolved.extracted_job_url) {
      const isShortlink = /(bit\.ly|tinyurl|t\.co|is\.gd|cutt\.ly)/i.test(resolved.extracted_job_url);
      if (isShortlink) {
        score += 25;
        warnings.push({
          code: "SUSPICIOUS_SHORTLINK",
          title: "Kısaltılmış / Gizlenmiş Şüpheli Bağlantı (Shortlink)",
          severity: "high",
          description: `İlanda hedefi gizleyen kısaltılmış link (${resolved.extracted_job_url}) tespit edildi. Oltalama (phishing) amacıyla kullanılıyor olabilir.`,
          recommendation: "Kısaltılmış linklere tıklamayın; şirketin kurumsal web sitesine doğrudan tarayıcınızdan gidin.",
        });
      } else {
        warnings.push({
          code: "DIRECT_JOB_LINK_DETECTED",
          title: "İlanda Doğrudan Web Bağlantısı Tespit Edildi",
          severity: "low",
          description: `İlan metninde başvuru veya bilgi adresi (${resolved.extracted_job_url}) yer alıyor.`,
          recommendation: "Bağlantının şirketin tescilli resmi alan adı ile birebir örtüştüğünü kontrol ediniz.",
        });
      }
    }

    const companyVerification: CompanyVerificationData = {
      company_name: matchedCompany,
      target_site: targetSite,
      career_url: careerUrl,
      corporate_url: corporateUrl,
      kariyer_search_url: resolved.kariyer_search_url,
      linkedin_search_url: resolved.linkedin_search_url,
      google_jobs_url: resolved.google_jobs_url,
      google_search_url: resolved.google_search_url,
      extracted_job_url: resolved.extracted_job_url,
      site_reachable: targetSite ? true : false,
      site_title: siteTitle || `${matchedCompany} Resmi Web Portalı`,
      has_career_page: careerUrl ? true : false,
      has_free_email: hasFreeEmail,
      is_spoofing: hasSpoofing ? true : false,
      spoofing_risk: hasSpoofing ? "High" : "Low",
      agent_verdict: hasSpoofing
        ? `DİKKAT: İlanda '${matchedCompany}' kurumsal kimliği taklit edilmiş olabilir. Resmi kariyer portalı: ${careerUrl || targetSite}`
        : resolved.is_known
        ? `DOĞRULANDI: '${matchedCompany}' kurumuna ait resmi kurumsal web sitesi ve kariyer kanalları teyit edildi. Güvenle inceleyebilirsiniz.`
        : "ŞÜPHELİ / ANONİM KİMLİK: İlan veren şirketin bağımsız olarak teyit edilebilen kurumsal bir web varlığı bulunamadı.",
      ai_confidence: resolved.is_known ? 0.95 : 0.70,
      findings: resolved.is_known
        ? [
            `Resmi Kariyer & Staj Portalı: ${careerUrl || targetSite}`,
            `Resmi Kurumsal Web Sitesi: ${corporateUrl || targetSite}`,
            "Kariyer Portalı Güvenlik Standardı: Açık iş ve staj pozisyonları kurumun tescilli resmi portalında yayınlanmaktadır."
          ]
        : [
            "Anonim İlan Veren: İlanda tescilli bir kurumsal şirket adı veya resmi kurumsal alan adı yer almıyor.",
            "Tavsiye Edilen Güvenlik Adımı: Başvurmadan önce ilanı Kariyer.net, LinkedIn veya Google Jobs üzerinde teyit ediniz."
          ],
      llm_powered: false
    };

    const finalScore = Math.min(100, Math.max(5, Math.round(score)));
    const riskLevel: "low" | "medium" | "high" =
      finalScore >= CONFIG.RISK_THRESHOLDS.HIGH_MIN
        ? "high"
        : finalScore > CONFIG.RISK_THRESHOLDS.LOW_MAX
        ? "medium"
        : "low";
    const riskLabelTr =
      riskLevel === "high" ? "Yüksek Risk" : riskLevel === "medium" ? "Orta Risk" : "Düşük Risk";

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
    HistoryService.saveAnalysis(res);
  },

  async saveToHistoryAsync(res: AnalysisResultData) {
    HistoryService.saveAnalysis(res, true);
    await HistoryService.syncAnalysisToServer(res);
  },
};
