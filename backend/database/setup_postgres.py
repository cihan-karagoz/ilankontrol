import os
import sys
import hashlib
from dotenv import load_dotenv

# Ortamlar arası site-packages desteği
for p in [
    r"C:\Users\CIHAN\AppData\Local\Programs\Python\Python313\Lib\site-packages",
    r"C:\Users\CIHAN\AppData\Roaming\Python\Python313\site-packages"
]:
    if os.path.exists(p) and p not in sys.path:
        sys.path.append(p)

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

load_dotenv()

def setup_postgresql(database_url: str = None):
    """
    PostgreSQL üzerinde 'ilankontrol' veritabanını oluşturur,
    tabloları kurar ve başlangıç verilerini (Admin, Moderatör vb.) ekler.
    """
    if not database_url:
        database_url = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/ilankontrol")

    print("========================================================")
    print("   İlanKontrol — PostgreSQL & pgAdmin Kurulum Aracı")
    print("========================================================")
    print(f"Hedef URL: {database_url.split('@')[-1] if '@' in database_url else database_url}")

    # 1. Adım: Ana sunucuya bağlanıp 'ilankontrol' veritabanı var mı kontrol et
    if "@" in database_url and "/" in database_url:
        base_url = database_url.rsplit("/", 1)[0] + "/postgres"
        db_name = database_url.rsplit("/", 1)[1]
    else:
        base_url = "postgresql://postgres:postgres@localhost:5432/postgres"
        db_name = "ilankontrol"

    print(f"\n[1/4] PostgreSQL sunucusuna bağlanılıyor...")
    try:
        root_engine = create_engine(base_url, isolation_level="AUTOCOMMIT")
        with root_engine.connect() as conn:
            check_db = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :d"),
                {"d": db_name}
            ).fetchone()

            if not check_db:
                print(f" -> '{db_name}' veritabanı bulunamadı, oluşturuluyor...")
                conn.execute(text(f"CREATE DATABASE {db_name}"))
                print(f" -> '{db_name}' veritabanı başarıyla oluşturuldu!")
            else:
                print(f" -> '{db_name}' veritabanı zaten mevcut.")
    except Exception as e:
        print(f" [!] Sunucu bağlantı uyarısı: {e}")
        print(" [!] pgAdmin üzerinden 'ilankontrol' veritabanını manuel oluşturup devam edebilirsiniz.")

    # 2. Adım: 'ilankontrol' veritabanına bağlanıp tabloları oluştur
    print(f"\n[2/4] '{db_name}' veritabanına bağlanılıyor ve tablolar senkronize ediliyor...")
    try:
        pg_engine = create_engine(database_url)
        from backend.database.connection import Base
        from backend.database.models import User, Analysis, Report, Feedback, ModelVersion, DailyStat

        Base.metadata.create_all(bind=pg_engine)
        print(" -> Tablolar başarıyla oluşturuldu:")
        print("    - users (Kullanıcı hesapları ve roller)")
        print("    - analyses (İş ilanı analizleri ve risk puanları)")
        print("    - reports (Şikayetler ve moderatör kuyruğu)")
        print("    - feedbacks (Kullanıcı geri bildirimleri)")
        print("    - model_versions (Makine öğrenmesi modelleri)")
        print("    - daily_stats (Günlük analiz istatistikleri)")

        # 3. Adım: Başlangıç kullanıcı ve test verilerini yükle (Seed)
        print(f"\n[3/4] Başlangıç verileri yükleniyor (Seed Data)...")
        from backend.database.seed import seed_database
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=pg_engine)
        session = SessionLocal()
        seed_database(session)
        session.close()
        print(" -> Başlangıç hesapları hazır:")
        print("    * Admin:      admin@ilankontrol.com      (Şifre: Admin123!)")
        print("    * Moderatör:  moderator@ilankontrol.com  (Şifre: Mod123!)")
        print("    * Kullanıcı:  kullanici@ilankontrol.com  (Şifre: User123!)")

        print(f"\n[4/4] Kurulum tamamlandı! Şimdi pgAdmin üzerinden 'ilankontrol' veritabanını görüntüleyebilirsiniz.")
        print("========================================================")
        return True

    except Exception as e:
        print(f"\n[HATA] Tablo oluşturma veya veri yükleme başarısız: {e}")
        print("\nÇözüm İpucu: pgAdmin 4 açıp 'init_pgadmin.sql' dosyasını Query Tool ile de doğrudan çalıştırabilirsiniz.")
        return False

if __name__ == "__main__":
    url_arg = sys.argv[1] if len(sys.argv) > 1 else None
    setup_postgresql(url_arg)
