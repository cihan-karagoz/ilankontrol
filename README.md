# 🛡️ İlanKontrol — AI Destekli Sahte İş İlanı Tespit Platformu

Yapay zekâ, kural motoru, EMSCAD makine öğrenmesi ve şirket web sitesi denetleyen otonom AI ajanını birleştiren siber güvenlik ve iş arayan koruma platformu.

---

## 🚀 Hızlı Başlangıç

### 1. Tek Tıkla Başlatma (Önerilen - Windows)
Klasördeki **`baslat_proje.bat`** dosyasına çift tıklayarak hem FastAPI backend servisini hem de Next.js frontend uygulamasını aynı anda başlatabilirsiniz:
- **Web Arayüzü:** [http://localhost:3000](http://localhost:3000)
- **FastAPI Dokümantasyonu (Swagger):** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 🌐 Sayfa Rotaları (Routes)

| Rota | Açıklama |
|---|---|
| **`/`** | **Public Landing Page:** Hero, "Nasıl Çalışır?", "Özellikler", "Güvenlik & Sınırlar", CTA butonları |
| **`/giris`** | **Giriş Sayfası:** 3D animasyonlu cam efektli giriş kartı & 4 kademeli rol seçimi |
| **`/kayit`** | **Kayıt Sayfası:** Ad Soyad, E-posta, Şifre gücü göstergesi ve kullanım koşulları |
| **`/sifremi-unuttum`** | **Şifre Sıfırlama:** Güvenli e-posta bildirim ekranı |
| **`/panel`** | **Kullanıcı Paneli:** Özet kartları, hızlı analiz girişi, son analizler |
| **`/analiz`** | **İlan Güvenlik Analizi:** Metin ve Ekran Görüntüsü (OCR) analizi, risk göstergesi |
| **`/gecmisim`** | **Analiz Geçmişim:** Arama, risk seviyesine göre filtreleme, detay inceleme |
| **`/moderasyon`** | **Moderasyon Merkezi (Moderatör & Admin):** İhbar kuyruğu, onaylama ve reddetme |
| **`/yonetim`** | **Model Yönetimi (Yalnızca Admin):** Recall, F1, PR-AUC metrikleri ve yeniden eğitim |
| **`/ayarlar`** | **Hesap Ayarları:** Profil, şifre değiştirme ve KVKK / veri silme (NFR-07) |

---

## ⚖️ Önemli Etik Kural & Dil Standardı
Sistemimiz hiçbir şirketi veya ilanı tek başına "kesin olarak dolandırıcı" olarak yaftalamaz. Tüm açıklamalar:
- *"Bu ilan yüksek risk göstergeleri içeriyor."*
- *"Otomatik sistemler yanılabileceği için kesin hukuki bir dolandırıcılık hükmü niteliği taşımaz."*
prensibine uygun olarak sunulur.

---

## 💻 Masaüstü Uygulaması (Electron)
Platform web kod tabanını paylaşarak masaüstünde güvenli Electron penceresinde çalıştırılabilir:
```bash
cd frontend
npm run desktop:dev
```
- `contextIsolation: true`
- `nodeIntegration: false`
- Kısıtlı Preload API & Güvenli Sandbox

---

## 👥 Proje Ekibi
- **Cihan Karagöz**
- **Beyza Nur Kurt**
- **Merve Erkan**
- **Beyzanur Özkan**
- **Ders Danışmanı:** Dr. Mehmet Said Nur Yağmahan
