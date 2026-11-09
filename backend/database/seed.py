import hashlib
import os
import datetime
from backend.database.connection import get_engine, Base, SessionLocal
from sqlalchemy.orm import Session
from backend.database.models import User, Report, ModelVersion, DailyStat, Analysis

def hash_password(password: str) -> str:
    """Güvenli salt + SHA-256 parola özetleme."""
    salt = "ilankontrol_secure_salt_2026"
    return hashlib.sha256((salt + password).encode("utf-8")).hexdigest()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return hash_password(plain_password) == hashed_password

def seed_database(db: Session = None):
    engine = get_engine()
    Base.metadata.create_all(bind=engine)

    close_session = False
    if db is None:
        db = SessionLocal()
        close_session = True

    try:
        # 1. Varsayılan Kullanıcıları Oluştur
        default_users = [
            {
                "email": "admin@ilankontrol.com",
                "password": hash_password("Admin123!"),
                "role": "admin"
            },
            {
                "email": "moderator@ilankontrol.com",
                "password": hash_password("Mod123!"),
                "role": "moderator"
            },
            {
                "email": "kullanici@ilankontrol.com",
                "password": hash_password("User123!"),
                "role": "user"
            },
            {
                "email": "ziyaretci@ilankontrol.com",
                "password": hash_password("Visitor123!"),
                "role": "visitor"
            }
        ]

        for u_data in default_users:
            existing = db.query(User).filter(User.email == u_data["email"]).first()
            if not existing:
                user = User(
                    email=u_data["email"],
                    password_hash=u_data["password"],
                    role=u_data["role"],
                    is_active=True
                )
                db.add(user)
        db.commit()

        # 2. Varsayılan Moderasyon Şikayetlerini (Community Reports) Ekle
        if db.query(Report).count() == 0:
            reports_data = [
                {
                    "snippet": "Trendyol adına evden çalışacak e-ticaret sipariş onay personeli aranmaktadır. Haftalık 20.000 TL garanti kazanç...",
                    "reason": "WhatsApp üzerinden iletişime zorlayıp 650 TL IBAN teminatı istedi. Marka taklidi var.",
                    "reported_by_email": "ahmet.y@gmail.com",
                    "status": "Pending"
                },
                {
                    "snippet": "Global Kargo Evden Paketleme İşi. Günde 2 saat çalışarak aylık 45.000 TL kazanç...",
                    "reason": "TC Kimlik numarası ve kayıt parası talep ediyor.",
                    "reported_by_email": "selin.k@hotmail.com",
                    "status": "Pending"
                },
                {
                    "snippet": "Amazon e-Ticaret Ürün Değerlendirme Elemanı. Görev başı 500 TL nakit ödeme...",
                    "reason": "Kripto cüzdana para aktarımı yaptırmaya çalışıyorlar.",
                    "reported_by_email": "can.b@yahoo.com",
                    "status": "Approved"
                }
            ]
            for rep in reports_data:
                db_report = Report(
                    snippet=rep["snippet"],
                    reason=rep["reason"],
                    reported_by_email=rep["reported_by_email"],
                    status=rep["status"]
                )
                db.add(db_report)
            db.commit()

        # 3. Model Versiyon Bilgisini Ekle (EMSCAD-LR)
        if db.query(ModelVersion).count() == 0:
            admin_user = db.query(User).filter(User.role == "admin").first()
            admin_id = admin_user.id if admin_user else None

            mv = ModelVersion(
                created_by=admin_id,
                version_tag="EMSCAD-LR-v1.0",
                recall=0.86, # Hedef >= 0.80
                f1_score=0.74, # Hedef >= 0.70
                pr_auc=0.79,
                is_active=True
            )
            db.add(mv)
            db.commit()

        print("[DATABASE] Başlangıç verileri (Seed Data) başarıyla yüklendi.")
    except Exception as e:
        db.rollback()
        print(f"[DATABASE] Seed hatası: {e}")
    finally:
        if close_session:
            db.close()

if __name__ == "__main__":
    seed_database()
