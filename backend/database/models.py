import uuid
import datetime
from sqlalchemy import (
    Column,
    String,
    Boolean,
    Integer,
    Float,
    Text,
    DateTime,
    ForeignKey,
    JSON,
    Date
)
from sqlalchemy.orm import relationship
from backend.database.connection import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    full_name = Column(String(255), nullable=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="user") # visitor, user, moderator, admin
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    verification_code = Column(String(10), nullable=True)
    failed_login_attempts = Column(Integer, default=0, nullable=False)
    locked_until = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True) # Soft delete (NFR-07)

    analyses = relationship("Analysis", back_populates="user", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="user", foreign_keys="Report.user_id")
    feedbacks = relationship("Feedback", back_populates="user")

class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    job_title = Column(String(255), nullable=True)
    company_name = Column(String(255), nullable=True)
    source_url = Column(String(500), nullable=True)
    posting_text = Column(Text, nullable=False)
    rule_score = Column(Integer, default=0, nullable=False)
    ml_score = Column(Float, default=0.0, nullable=False)
    bert_score = Column(Float, nullable=True)
    final_score = Column(Float, nullable=False)
    risk_label = Column(String(50), nullable=False) # Low, Medium, High
    company_verification = Column(JSON, nullable=True) # AI Ajanı ve resmi web doğrulama verisi
    explanation = Column(JSON, nullable=True) # Uyarılar ve kural dökümü
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="analyses")
    reports = relationship("Report", back_populates="analysis", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="analysis", cascade="all, delete-orphan")

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    analysis_id = Column(String(36), ForeignKey("analyses.id", ondelete="CASCADE"), nullable=True, index=True)
    snippet = Column(Text, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(50), default="Pending", nullable=False, index=True) # Pending, Approved, Rejected
    reported_by_email = Column(String(255), nullable=True)
    reviewed_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    reviewed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="reports", foreign_keys=[user_id])
    reviewer = relationship("User", foreign_keys=[reviewed_by])
    analysis = relationship("Analysis", back_populates="reports")

class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    analysis_id = Column(String(36), ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False, index=True)
    is_correct = Column(Boolean, nullable=False)
    user_label = Column(String(50), nullable=True) # Low, Medium, High
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="feedbacks")
    analysis = relationship("Analysis", back_populates="feedbacks")

class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    created_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    version_tag = Column(String(50), nullable=False)
    recall = Column(Float, nullable=False) # Hedef >= 0.80
    f1_score = Column(Float, nullable=False) # Hedef >= 0.70
    pr_auc = Column(Float, nullable=False)
    is_active = Column(Boolean, default=False, nullable=False)
    trained_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    creator = relationship("User")

class DailyStat(Base):
    __tablename__ = "daily_stats"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    stat_date = Column(Date, unique=True, nullable=False)
    total_analyses = Column(Integer, default=0, nullable=False)
    low_count = Column(Integer, default=0, nullable=False)
    medium_count = Column(Integer, default=0, nullable=False)
    high_count = Column(Integer, default=0, nullable=False)
    report_count = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
