import asyncio
from backend.main import app, analyze_job_posting, login, get_reports
from backend.schemas import JobPostingRequest, LoginRequest
from backend.database import SessionLocal

SAMPLE_SCAM = """
Trendyol adına evden çalışacak e-ticaret sipariş onay personeli aranmaktadır.
Haftalık 20.000 TL net kazanç, günde sadece 1 saat çalışarak yüksek gelir fırsatı!
Başvurular yalnızca WhatsApp üzerinden kabul edilir: 0555 123 45 67.
İşe başlamadan önce eğitim ve hesap tanımlama ücreti olarak TR12 3456 7890 1234 5678 9012 34 numaralı IBAN hesabına 650 TL yatırılması zorunludur.
Ayrıca nüfus cüzdanı ön arka görselinizi whatsapp hattımıza iletiniz.
İletişim e-posta: trendyol.destek.ik@gmail.com
"""

async def run_test():
    db = SessionLocal()
    print("=== 1. VERİTABANI KULLANICI GİRİŞ (AUTH) TESTİ ===")
    roles_to_test = [
        ("admin@ilankontrol.com", "Admin123!", "admin"),
        ("moderator@ilankontrol.com", "Mod123!", "moderator"),
        ("kullanici@ilankontrol.com", "User123!", "user")
    ]
    for email, password, expected_role in roles_to_test:
        req = LoginRequest(email=email, password=password)
        auth_res = await login(req, db=db)
        print(f" -> Giriş Başarılı: {email} | Rol: {auth_res.user.role} | Token: {auth_res.access_token[:20]}...")
        assert auth_res.user.role == expected_role

    print("\n=== 2. VERİTABANI ANALİZ TESTİ ===")
    analysis_req = JobPostingRequest(text=SAMPLE_SCAM.strip())
    res = await analyze_job_posting(analysis_req, db=db)
    print(f" -> Analiz ID: {res.id}")
    print(f" -> Nihai Risk Skoru: {res.final_score} / 100 ({res.risk_label})")
    print(f" -> Tespit Edilen Şirket: {res.company_verification.company_name}")
    print(f" -> Hedef Web Sitesi: {res.company_verification.target_site}")
    print(f" -> Marka Taklidi (Spoofing): {res.company_verification.is_spoofing}")

    print("\n=== 3. VERİTABANI MODERASYON KUYRUĞU TESTİ ===")
    reports_res = await get_reports(db=db)
    print(f" -> Kuyruktaki Toplam Rapor Sayısı: {reports_res['total']}")
    for rep in reports_res['reports']:
        print(f"    - [{rep['status']}] {rep['reported_by']}: {rep['reason']}")

    db.close()
    print("\n✅ TÜM VERİTABANI TESTLERİ BAŞARIYLA GEÇTİ!")

if __name__ == "__main__":
    asyncio.run(run_test())
