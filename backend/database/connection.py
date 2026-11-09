import os
import sys

# Ortamlar arası site-packages desteği
for p in [
    r"C:\Users\CIHAN\AppData\Local\Programs\Python\Python313\Lib\site-packages",
    r"C:\Users\CIHAN\AppData\Roaming\Python\Python313\site-packages"
]:
    if os.path.exists(p) and p not in sys.path:
        sys.path.append(p)

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

# PostgreSQL URL örneği: postgresql://postgres:postgres@localhost:5432/ilankontrol
# Eğer PostgreSQL yapılandırılmamışsa veya erişilemezse yerel SQLite veritabanına otomatik fallback yapar
# Veritabanı Yapılandırması:
# Varsayılan olarak anında ve sıfır yapılandırmayla çalışan yerel SQLite (ilankontrol.db) kullanılır.
# PostgreSQL kullanmak için ortam değişkenine DATABASE_URL (örn. postgresql://user:pass@localhost:5432/ilankontrol) verilebilir.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./ilankontrol.db")
Base = declarative_base()

def _create_initial_engine():
    if DATABASE_URL.startswith("postgresql"):
        try:
            pg_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
            print("[DATABASE] PostgreSQL motoru aktif.")
            return pg_engine
        except Exception as e:
            print(f"[DATABASE] PostgreSQL başlatma hatası ({e}), SQLite'a geçiliyor...")

    sqlite_engine = create_engine(
        "sqlite:///./ilankontrol.db",
        connect_args={"check_same_thread": False}
    )
    print("[DATABASE] SQLite yerel veritabanı (ilankontrol.db) aktif.")
    return sqlite_engine

engine = _create_initial_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_engine():
    return engine

def get_session():
    return SessionLocal()

def get_db():
    """FastAPI Depends ile veritabanı oturumu sağlayan jeneratör."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
