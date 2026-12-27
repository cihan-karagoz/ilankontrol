// İlanKontrol Açık ve Ayrık Demo / Mock Veri Seti

export interface AnalysisWarning {
  code: string;
  title: string;
  severity: "low" | "medium" | "high";
  description: string;
  evidence?: string;
  recommendation: string;
}

export interface CompanyVerificationData {
  company_name: string;
  target_site?: string;
  career_url?: string;
  corporate_url?: string;
  kariyer_search_url?: string;
  linkedin_search_url?: string;
  google_jobs_url?: string;
  extracted_job_url?: string | null;
  google_search_url?: string;
  site_reachable: boolean;
  site_title?: string;
  has_career_page: boolean;
  has_free_email: boolean;
  is_spoofing: boolean;
  spoofing_risk: "Critical" | "High" | "Medium" | "Low" | "None" | string;
  agent_verdict: string;
  ai_confidence: number;
  findings: string[];
  llm_powered?: boolean;
}

export interface AnalysisResultData {
  id: string;
  job_title?: string;
  company_name?: string;
  source_url?: string;
  risk_score: number; // 0 - 10
  risk_level: "low" | "medium" | "high";
  risk_label_tr: "Düşük Risk" | "Orta Risk" | "Yüksek Risk";
  warnings: AnalysisWarning[];
  company_verification?: CompanyVerificationData;
  rule_score: number;
  ml_score: number;
  bert_score?: number;
  model_version: string;
  analyzed_at: string;
  posting_text: string;
  is_mock?: boolean;
}

export const MOCK_SCENARIOS = {
  HIGH_RISK: {
    title: "Evden Sipariş Onay Elemanı (WhatsApp + IBAN)",
    company: "Trendyol Adına (Yetkisiz)",
    text: `Trendyol adına evden çalışacak e-ticaret sipariş onay personeli aranmaktadır.
Haftalık 20.000 TL net kazanç, günde sadece 1 saat çalışarak yüksek gelir fırsatı!
Deneyim aranmamaktadır. Başvurular yalnızca WhatsApp üzerinden kabul edilir: 0555 123 45 67 (Lütfen aramayınız, mesaj atınız).
İşe başlamadan önce eğitim ve sistem hesabı açılış bedeli olarak TR12 3456 7890 1234 5678 9012 34 numaralı IBAN hesabına 650 TL yatırılması zorunludur.
Ayrıca kimlik doğrulama için nüfus cüzdanı ön-arka fotoğrafınızı WhatsApp hattımıza iletiniz.
İletişim e-posta: trendyol.destek.ik@gmail.com`,
    result: {
      id: "mock-high-1",
      job_title: "Evden Sipariş Onay Elemanı",
      company_name: "Trendyol (Marka Taklidi İddiası)",
      risk_score: 8.8,
      risk_level: "high" as const,
      risk_label_tr: "Yüksek Risk" as const,
      rule_score: 9.0,
      ml_score: 8.6,
      bert_score: 8.8,
      model_version: "EMSCAD-LR-v1.0 + BERT-Safe",
      analyzed_at: new Date().toISOString(),
      warnings: [
        {
          code: "FEE_REQUEST",
          title: "Ön Ücret veya Teminat Talebi",
          severity: "high" as const,
          description: "İlanda işe başlamak veya eğitim materyali için adayın önceden para yatırması talep ediliyor.",
          evidence: "650 TL yatırılması zorunludur",
          recommendation: "Yasal hiçbir kurumsal firma adaydan başvuru veya eğitim bedeli talep etmez. Asla para transferi yapmayın.",
        },
        {
          code: "BANK_DETAILS",
          title: "IBAN veya Banka Hesabı Talebi",
          severity: "high" as const,
          description: "Mülakat aşamasında kişisel banka hesap ve IBAN bilgisi isteniyor.",
          evidence: "TR12 3456 7890 1234 5678 9012 34",
          recommendation: "İşe resmi sözleşmeyle başlanmadan önce banka bilgisi paylaşılmamalıdır.",
        },
        {
          code: "WHATSAPP_ONLY",
          title: "Yalnızca Mesajlaşma Uygulaması ile İletişim",
          severity: "medium" as const,
          description: "Kurumsal kariyer portalı yerine doğrudan anlık mesajlaşma uygulamasına (WhatsApp) yönlendirilmiş.",
          evidence: "Başvurular yalnızca WhatsApp üzerinden kabul edilir",
          recommendation: "Şirketin resmi web sitesi ve kurumsal e-posta adresleri üzerinden iletişimi doğrulayın.",
        },
        {
          code: "SUSPICIOUS_EMAIL",
          title: "Ücretsiz E-posta Alan Adı (@gmail.com)",
          severity: "medium" as const,
          description: "Kurumsal alan adı uzantısı yerine ücretsiz halka açık e-posta servisi kullanılıyor.",
          evidence: "trendyol.destek.ik@gmail.com",
          recommendation: "Tanınmış kurumsal markalar asla genel ücretsiz e-posta adresleri ile işe alım yürütmez.",
        },
      ],
      company_verification: {
        company_name: "Trendyol",
        target_site: "https://www.trendyol.com",
        site_reachable: true,
        site_title: "Trendyol - Türkiye'nin Lider E-Ticaret Platformu",
        has_career_page: true,
        has_free_email: true,
        is_spoofing: true,
        spoofing_risk: "Critical",
        agent_verdict: "KRİTİK TEHLİKE: İlanda kurumsal 'Trendyol' markası adı geçmesine rağmen iletişim için ücretsiz '@gmail.com' adresi ve WhatsApp kullanılmıştır. Resmi site teyit edilmeli ancak bu ilana itibar edilmemelidir.",
        ai_confidence: 0.96,
        findings: [
          "Kurumsal marka kimliği ('Trendyol') taklit edilmiş.",
          "Resmi Trendyol web sitesi: https://www.trendyol.com",
          "İlandaki e-posta kurumsal alan adı ile uyuşmuyor."
        ],
        llm_powered: true
      },
      is_mock: true,
    },
  },

  LOW_RISK: {
    title: "Frontend Developer (React / Next.js)",
    company: "TechCorp Yazılım A.Ş.",
    text: `TechCorp Yazılım A.Ş. olarak bünyemizde görevlendirilmek üzere 'Frontend Developer (React / Next.js)' arıyoruz.
Aranan Nitelikler:
- Modern JavaScript/TypeScript ve React ekosisteminde en az 2 yıl deneyim
- RESTful API entegrasyonu ve state management konularına hakim
- Git versiyon kontrol sistemi kullanımı
Çalışma Modeli: Hibrit (İstanbul / Maslak ofis veya uzaktan).
Resmi şirket web sitemiz: https://www.techcorp.com.tr
Başvurular yalnızca kurumsal kariyer portalımız veya kariyer@techcorp.com.tr adresi üzerinden özgeçmiş ile kabul edilmektedir. İşe alım sürecimizde hiçbir adaydan ücret talep edilmez.`,
    result: {
      id: "mock-low-1",
      job_title: "Frontend Developer (React / Next.js)",
      company_name: "TechCorp Yazılım A.Ş.",
      risk_score: 1.2,
      risk_level: "low" as const,
      risk_label_tr: "Düşük Risk" as const,
      rule_score: 0,
      ml_score: 1.4,
      bert_score: 1.0,
      model_version: "EMSCAD-LR-v1.0",
      analyzed_at: new Date().toISOString(),
      warnings: [],
      company_verification: {
        company_name: "TechCorp Yazılım A.Ş.",
        target_site: "https://www.techcorp.com.tr",
        site_reachable: true,
        site_title: "TechCorp Yazılım - Kurumsal Teknoloji Çözümleri",
        has_career_page: true,
        has_free_email: false,
        is_spoofing: false,
        spoofing_risk: "Low",
        agent_verdict: "DOĞRULANDI: 'TechCorp Yazılım A.Ş.' şirketinin resmi web sitesi ve kurumsal e-posta alan adı aktif ve güvenli.",
        ai_confidence: 0.94,
        findings: [
          "Resmi web sitesi doğrulandı: https://www.techcorp.com.tr",
          "Kurumsal kariyer sayfası ve iletişim adresi teyit edildi."
        ],
        llm_powered: false
      },
      is_mock: true,
    },
  },
};
