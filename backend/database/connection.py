import os
import sys

# Ortamlar arası site-packages desteği
for p in [
    r"C:\Users\CIHAN\AppData\Local\Programs\Python\Python313\Lib\site-packages",
    r"C:\Users\CIHAN\AppData\Roaming\Python\Python313\site-packages"
]:
    if os.path.exists(p) and p not in sys.path:
        sys.path.append(p)

from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

# Önce backend/.env, sonra kök .env dosyasını yükle
_BACKEND_ENV = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_BACKEND_ENV)
load_dotenv()

# PostgreSQL URL örneği: postgresql://postgres:postgres@localhost:5432/ilankontrol
# Eğer PostgreSQL yapılandırılmamışsa veya erişilemezse yerel SQLite veritabanına otomatik fallback yapar
_raw_db_url = os.getenv("DATABASE_URL", "sqlite:///./ilankontrol.db").strip()
# Render.com / bulut sağlayıcılar bazen "postgres://" verir; SQLAlchemy 2.0 "postgresql://" ister
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = _raw_db_url.replace("postgres://", "postgresql://", 1)
DATABASE_URL = _raw_db_url
Base = declarative_base()

ACTIVE_DB_TYPE = "SQLite"

def _create_initial_engine():
    global ACTIVE_DB_TYPE
    if DATABASE_URL.startswith("postgresql"):
        try:
            pg_engine = create_engine(
                DATABASE_URL,
                pool_pre_ping=True,
                pool_size=10,
                max_overflow=20,
                connect_args={"connect_timeout": 10}
            )
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            ACTIVE_DB_TYPE = "PostgreSQL"
            print(f"[DATABASE] PostgreSQL veritabanına başarıyla bağlandı! ({DATABASE_URL.split('@')[-1]})")
            return pg_engine
        except Exception as e:
            print(f"[DATABASE] PostgreSQL bağlantı hatası: {e}")
            print("[DATABASE] Güvenli yerel SQLite (ilankontrol.db) fallback motoru devreye alınıyor...")

    ACTIVE_DB_TYPE = "SQLite"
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

def get_db_info():
    """Mevcut veritabanı durumunu ve türünü döner."""
    return {
        "active_type": ACTIVE_DB_TYPE,
        "is_postgres": ACTIVE_DB_TYPE == "PostgreSQL",
        "url_masked": DATABASE_URL.split("@")[-1] if "@" in DATABASE_URL else DATABASE_URL
    }
