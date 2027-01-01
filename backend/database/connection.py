import os
import sys
import time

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

_raw_db_url = os.getenv("DATABASE_URL", "sqlite:///./ilankontrol.db").strip()
# Render.com / bulut sağlayıcılar bazen "postgres://" verir; SQLAlchemy 2.0 "postgresql+psycopg2://" ister
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = _raw_db_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif _raw_db_url.startswith("postgresql://"):
    _raw_db_url = _raw_db_url.replace("postgresql://", "postgresql+psycopg2://", 1)

DATABASE_URL = _raw_db_url
IS_CLOUD_POSTGRES = DATABASE_URL.startswith("postgresql") and (
    os.getenv("RENDER") == "true" or "dpg-" in DATABASE_URL or "render.com" in DATABASE_URL
)
Base = declarative_base()

ACTIVE_DB_TYPE = "SQLite"
LAST_DB_ERROR = None


def _build_pg_connect_args(url: str) -> dict:
    args = {"connect_timeout": 15}
    # Harici bulut PostgreSQL bağlantıları SSL ister
    if "render.com" in url or "neon.tech" in url or "supabase.co" in url:
        args["sslmode"] = "require"
    return args


def _create_initial_engine():
    global ACTIVE_DB_TYPE, LAST_DB_ERROR
    if DATABASE_URL.startswith("postgresql"):
        connect_args = _build_pg_connect_args(DATABASE_URL)
        pg_engine = create_engine(
            DATABASE_URL,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20,
            pool_recycle=300,
            connect_args=connect_args,
        )

        # Bulut PostgreSQL uykudan uyanırken birkaç saniye gecikebilir; tekrar dene
        max_attempts = 6 if IS_CLOUD_POSTGRES else 2
        for attempt in range(1, max_attempts + 1):
            try:
                with pg_engine.connect() as conn:
                    conn.execute(text("SELECT 1"))
                ACTIVE_DB_TYPE = "PostgreSQL"
                LAST_DB_ERROR = None
                print(
                    f"[DATABASE] PostgreSQL veritabanına başarıyla bağlandı! "
                    f"(deneme {attempt}/{max_attempts}, {DATABASE_URL.split('@')[-1]})"
                )
                return pg_engine
            except Exception as e:
                LAST_DB_ERROR = f"{type(e).__name__}: {e}"
                print(f"[DATABASE] PostgreSQL bağlantı denemesi {attempt}/{max_attempts} başarısız: {LAST_DB_ERROR}")
                if attempt < max_attempts:
                    time.sleep(min(10, attempt * 2))

        # ÖNEMLİ: Bulut/Render ortamında veriler silinmesin diye ASLA geçici SQLite'a düşme!
        if IS_CLOUD_POSTGRES:
            ACTIVE_DB_TYPE = "PostgreSQL"
            print("[DATABASE] UYARI: Render ortamında SQLite fallback devre dışı; PostgreSQL motoru korunuyor.")
            return pg_engine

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
    """Mevcut veritabanı durumunu ve gerçek bağlantı kontrolünü döner."""
    connected = False
    current_error = LAST_DB_ERROR
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        connected = True
        current_error = None
    except Exception as e:
        current_error = f"{type(e).__name__}: {e}"

    return {
        "active_type": ACTIVE_DB_TYPE,
        "is_postgres": ACTIVE_DB_TYPE == "PostgreSQL",
        "connected": connected,
        "url_masked": DATABASE_URL.split("@")[-1] if "@" in DATABASE_URL else DATABASE_URL,
        "error": current_error,
    }
