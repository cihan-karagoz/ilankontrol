import re
from typing import Dict, Any, List

class RuleEngine:
    """
    Kapsamlı Regex ve Heuristik Tabanlı Kural Motoru.
    İş ilanı sahteciliği kalıplarını, finansal tuzakları, kimlik hırsızlığı emarelerini
    ve şüpheli iletişim kanallarını ayrıntılı olarak tespit eder.
    """

    def __init__(self):
        self.rules = [
            {
                "id": "fee_or_deposit",
                "weight": 40,
                "type": "danger",
                "title": "Ön Ödeme / Teminat / Kapora / Kayıt Bedeli Talebi",
                "desc": "İlanda başvuru, eğitim, malzeme, kargo, dosya masrafı, kapora veya teminat adı altında adaydan ön ödeme talep ediliyor.",
                "pattern": r"(ücret|para\s+yatır|depozito|teminat|kapora|kayıt\s+ücreti|kayıt\s+bedeli|başvuru\s+bedeli|dosya\s+masrafı|kargo\s+ücreti|malzeme\s+bedeli|eğitim\s+ücreti|güvence\s+bedeli|sigorta\s+bedeli|ön\s+ödeme|fee|deposit|pay\s+upfront|processing\s+fee|wire\s+money|send\s+money|purchase\s+equipment|crypto\s+transfer|application\s+fee)",
                "recommendation": "Hiçbir yasal ve kurumsal işveren işe alım veya staj sürecinde adaydan ücret, kapora veya teminat talep etmez. Asla para göndermeyin."
            },
            {
                "id": "bank_or_iban",
                "weight": 35,
                "type": "danger",
                "title": "Banka / IBAN / Papara / Kripto Cüzdan Talebi",
                "desc": "Mülakat veya resmi sözleşme aşaması olmadan adayın IBAN'ı, Papara/Payfix hesabı veya kripto cüzdan bilgisi isteniyor.",
                "pattern": r"(tr\d{2}\s?(\d{4}\s?){5}\d{2}|iban|hesap\s+numara|banka\s+hesap|papara|payfix|kripto\s+cüzdan|usdt|hesap\s+kiralama|bank\s+account|routing\s+number|swift\s+code|wire\s+transfer)",
                "recommendation": "Resmi ıslak imzalı veya e-imzalı iş sözleşmesi yapılmadan hiçbir kurumla banka veya ödeme hesabı bilgilerinizi paylaşmayın."
            },
            {
                "id": "identity_theft",
                "weight": 30,
                "type": "danger",
                "title": "Erken Kimlik / T.C. Kimlik / e-Devlet Şifresi Talebi",
                "desc": "İş teklifi yapılmadan adayın T.C. kimlik numarası, kimlik fotokopisi, ikametgahı veya e-Devlet şifresi isteniyor.",
                "pattern": r"(tc\s+kimlik|t\.c\.\s*kimlik|kimlik\s+fotokopi|nüfus\s+cüzdan|e-devlet\s+şifre|edevlet\s+şifre|ikametgah|adli\s+sicil\s+kaydı|id\s+card|passport\s+copy|social\s+security|ssn|driver's\s+license|national\s+id)",
                "recommendation": "Kimlik fotokopisi ve T.C. Kimlik numaranız adınıza sahte şirket açılışları veya yasa dışı aboneliklerde kullanılabilir. Erken aşamada paylaşmayın."
            },
            {
                "id": "get_rich_quick_scheme",
                "weight": 30,
                "type": "danger",
                "title": "Evde Paketleme / Görev Yap Kazan / Gerçek Dışı Kazanç Tuzağı",
                "desc": "Evde sabun/çorap paketleme, video izleme, sosyal medya beğenisi veya günde 1-2 saatte astronomik kazanç vaat eden saadet zinciri yapısı.",
                "pattern": r"(evde\s+paketleme|sabun\s+paketleme|çorap\s+paketleme|kına\s+paketleme|mandal\s+paketleme|davetiye\s+katlama|görev\s+yap|görev\s+yap\s+para\s+kazan|video\s+izle\s+kazan|beğeni\s+yap\s+kazan|günde\s+1\s+saat|oturduğunuz\s+yerden|ayda\s+100\.000|haftada\s+25\.000|haftada\s+50\.000|kolay\s+kazanç|no\s+effort|guaranteed\s+income)",
                "recommendation": "Evde paketleme ve görev yaparak para kazanma ilanlarının tamamına yakını kapora dolandırıcılığı veya kara para aklama paravanıdır."
            },
            {
                "id": "messaging_only",
                "weight": 25,
                "type": "warning",
                "title": "Resmi Olmayan İletişim Kanalı (WhatsApp / Telegram / DM)",
                "desc": "Kurumsal kariyer portalı veya resmi şirket e-postası yerine sadece WhatsApp veya Telegram üzerinden iletişim şart koşulmuş.",
                "pattern": r"(whatsapp|telegram|sadece\s+wp|wp\s+üzerinden|t\.me\/|wa\.me\/|\+90\s?5\d{2}|contact\s+via\s+whatsapp|message\s+on\s+telegram|dm\s+atın|instagram\s+üzerinden)",
                "recommendation": "Kurumsal işverenler başvuruları şirket kariyer siteleri, Kariyer.net, LinkedIn veya kurumsal e-posta ile toplar."
            },
            {
                "id": "urgency_pressure",
                "weight": 20,
                "type": "warning",
                "title": "Aciliyet Baskısı ve Mülakatsız Şartsız İşe Alım",
                "desc": "Adayı düşünmeden acele karar vermeye zorlayan 'şartsız alım', 'sınavsız', 'hemen başla', 'sınırlı kontenjan' gibi manipülatif ifadeler.",
                "pattern": r"(mülakatsız|şartsız|sınavsız|deneyimsiz\s+hemen|hemen\s+başla|acil\s+alınacak|kontenjan\s+sınırlı|hemen\s+başvur|bugün\s+son\s+gün|acele\s+edin|ön\s+koşulsuz)",
                "recommendation": "Herhangi bir mülakat veya yeterlilik değerlendirmesi yapılmadan teklif edilen işlerde dolandırıcılık ihtimali son derece yüksektir."
            },
            {
                "id": "free_email",
                "weight": 15,
                "type": "warning",
                "title": "Ücretsiz / Kişisel E-posta Servisi (@gmail, @hotmail vb.)",
                "desc": "Şirketin kurumsal alan adına ait resmi e-posta yerine ücretsiz ve anonim e-posta servisleri kullanılıyor.",
                "pattern": r"@(?:gmail|hotmail|yahoo|outlook|yandex|mail\.ru|proton|protonmail)\.com",
                "recommendation": "Büyük ve kurumsal firmalar her zaman kendi tescilli alan adlarına bağlı resmi e-posta adreslerini kullanırlar."
            },
            {
                "id": "insufficient_details",
                "weight": 10,
                "type": "info",
                "title": "Kısa / Yetersiz İlan Metni Bildirimi",
                "desc": "Girilen metin tam bir iş ilanı içeriği (görev tanımı, aranan nitelikler, çalışma koşulları) barındırmamaktadır. Risk değerlendirmesi ön inceleme niteliğindedir.",
                "pattern": r"^.{1,80}$",
                "recommendation": "İlanın tam detaylarını ve açık pozisyonları doğrulamak için şirketin resmi kariyer portalını ve Kariyer.net / LinkedIn sayfalarını ziyaret ediniz."
            }
        ]

    def evaluate(self, text: str) -> Dict[str, Any]:
        matched_reasons = []
        total_score = 0
        clean_text = text.strip()

        # 1. Standart kuralları tara
        for rule in self.rules:
            if rule["id"] == "insufficient_details":
                # Kısa metin kontrolü
                if len(clean_text) < 70 and not any(w in clean_text.lower() for w in ["iban", "kapora", "paketleme", "whatsapp"]):
                    total_score += rule["weight"]
                    matched_reasons.append({
                        "id": rule["id"],
                        "type": rule["type"],
                        "title": rule["title"],
                        "description": rule["desc"],
                        "recommendation": rule["recommendation"]
                    })
            else:
                if re.search(rule["pattern"], clean_text, re.IGNORECASE):
                    total_score += rule["weight"]
                    matched_reasons.append({
                        "id": rule["id"],
                        "type": rule["type"],
                        "title": rule["title"],
                        "description": rule["desc"],
                        "recommendation": rule.get("recommendation", "Resmi kanallardan doğrulama yapmadan ilerlemeyiniz.")
                    })

        # Doğrudan URL tespiti kuralı
        url_match = re.search(r'https?://[^\s<>"]+|www\.[^\s<>"]+', clean_text)
        if url_match:
            found_url = url_match.group(0)
            is_suspicious_url = any(bad in found_url.lower() for bad in ["bit.ly", "tinyurl", "t.co", "is.gd", "cutt.ly"])
            if is_suspicious_url:
                total_score += 25
                matched_reasons.append({
                    "id": "suspicious_shortlink",
                    "type": "danger",
                    "title": "Kısaltılmış / Gizlenmiş Şüpheli Bağlantı (Shortlink)",
                    "description": f"İlanda hedefi gizleyen kısaltılmış link ({found_url}) tespit edildi. Oltalama (phishing) amacıyla kullanılıyor olabilir.",
                    "recommendation": "Kısaltılmış linklere tıklamayın; şirketin kurumsal web sitesine doğrudan tarayıcınızdan gidin."
                })
            else:
                matched_reasons.append({
                    "id": "direct_job_link_detected",
                    "type": "info",
                    "title": "İlanda Doğrudan Web Bağlantısı Tespit Edildi",
                    "description": f"İlan metninde başvuru veya bilgi adresi ({found_url}) yer alıyor.",
                    "recommendation": "Bağlantının şirketin tescilli resmi alan adı ile birebir örtüştüğünü kontrol ediniz."
                })

        return {
            "rule_score": min(100, total_score),
            "matched_rules": matched_reasons
        }
