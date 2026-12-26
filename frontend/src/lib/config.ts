// İlanKontrol Yapılandırma ve Ortam Değişkenleri

export const CONFIG = {
  // FastAPI Backend URL (Ortam değişkeninden veya sabit Render bulut sunucusundan)
  API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    `${process.env.NEXT_PUBLIC_API_URL || "https://ilankontrol-api.onrender.com"}/api/v1`,
  
  // Açıkça belirtilen Geliştirici Demo / Mock Modu (VITE_USE_MOCK_DATA / NEXT_PUBLIC_USE_MOCK_DATA)
  // Backend kapalıysa veya açıkça demo modu istendiyse true olur
  USE_MOCK_DATA: process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true",

  APP_NAME: "İlanKontrol",
  VERSION: "1.0.0",

  // Risk Eşikleri (Şartnameye tam uyumlu)
  RISK_THRESHOLDS: {
    LOW_MAX: 39,     // 0 - 39: Düşük Risk (Yeşil)
    MEDIUM_MAX: 69,  // 40 - 69: Orta Risk (Sarı / Kehribar)
    HIGH_MIN: 70,    // 70 - 100: Yüksek Risk (Kırmızı)
  },

  MIN_ANALYSIS_CHAR_COUNT: 1, // Her uzunluktaki ilan metni analiz edilebilir
};
