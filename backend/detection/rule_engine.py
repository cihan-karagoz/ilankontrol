import re
from typing import Dict, Any, List

class RuleEngine:
    """
    Regex tabanlı kural motoru (FR-03).
    Hızlı ve deterministik göstergeleri anında tarar.
    """

    def __init__(self):
        self.rules = [
            {
                "id": "fee_request",
                "weight": 35,
                "type": "danger",
                "title": "Ön Ücret veya Teminat Talebi Tespit Edildi",
                "desc": "İlanda eğitim, kayıt, ekipman, kargo veya başvuru için ön para yatırma talebi bulundu.",
                "pattern": r"(ücret|para yatır|depozito|teminat|eğitim ücreti|kayıt ücreti|başvuru bedeli|fee|payment|deposit|pay upfront|processing fee|ön ödeme|wire money|send money|purchase equipment|crypto transfer|application fee|background check fee)",
            },
            {
                "id": "bank_details",
                "weight": 30,
                "type": "danger",
                "title": "Banka / IBAN Bilgisi Talebi",
                "desc": "Başvuru veya mülakat öncesinde doğrudan IBAN veya banka hesap numarası talep ediliyor.",
                "pattern": r"(tr\d{2}\s?(\d{4}\s?){5}\d{2}|iban|hesap numara|banka hesap|bank account|routing number|swift code|wire transfer)",
            },
            {
                "id": "messaging_only",
                "weight": 25,
                "type": "warning",
                "title": "Resmi Olmayan İletişim Kanalı (WhatsApp / Telegram)",
                "desc": "Kurumsal kariyer portalı yerine sadece WhatsApp veya Telegram üzerinden iletişim şart koşulmuş.",
                "pattern": r"(whatsapp|telegram|sadece wp|wp üzerinden|t\.me\/|wa\.me\/|\+90\s?5\d{2}|contact via whatsapp|message on telegram)",
            },
            {
                "id": "free_email",
                "weight": 15,
                "type": "warning",
                "title": "Ücretsiz / Genel E-posta Domaini",
                "desc": "Şirketin kurumsal uzantılı e-postası yerine ücretsiz servis (@gmail, @hotmail vb.) kullanılıyor.",
                "pattern": r"@(?:gmail|hotmail|yahoo|outlook|yandex)\.com",
            },
            {
                "id": "identity_theft",
                "weight": 25,
                "type": "danger",
                "title": "Erken Kimlik ve Hassas Veri Talebi",
                "desc": "İş sözleşmesi yapılmadan TC Kimlik, kimlik fotokopisi veya ikametgah gibi hassas veriler talep ediliyor.",
                "pattern": r"(tc kimlik|kimlik fotokopisi|nüfus cüzdanı|id card|passport copy|ikametgah|şifre|social security|ssn|driver's license|national id)",
            },
            {
                "id": "unrealistic_promise",
                "weight": 15,
                "type": "warning",
                "title": "Gerçekçi Olmayan Kazanç / Düşük Çaba Vaadi",
                "desc": "Piyasa standartlarına uymayan 'günde 1 saat çalışarak yüksek kazanç' gibi vaatler içeriyor.",
                "pattern": r"(günde 1 saat|ayda 100\.000|haftada 25\.000|haftada 50\.000|kolay kazanç|oturduğunuz yerden|günde 2 saat|1 hour a day|\$10,?000 a week|earn \$[0-9]{3,} daily|no effort|guaranteed income)",
            },
        ]

    def evaluate(self, text: str) -> Dict[str, Any]:
        matched_reasons = []
        total_score = 0

        for rule in self.rules:
            if re.search(rule["pattern"], text, re.IGNORECASE):
                total_score += rule["weight"]
                matched_reasons.append({
                    "id": rule["id"],
                    "type": rule["type"],
                    "title": rule["title"],
                    "description": rule["desc"]
                })

        return {
            "rule_score": min(100, total_score),
            "matched_rules": matched_reasons
        }
