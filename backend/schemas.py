from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class JobPostingRequest(BaseModel):
    text: str = Field(..., min_length=1, description="İlan metni")
    user_id: Optional[str] = None

class DetectionReason(BaseModel):
    id: str
    type: str
    title: str
    description: str

class ScoreBreakdown(BaseModel):
    rule_score: int
    ml_score: int
    bert_score: int
    company_penalty: int
    transformer_available: bool

class CompanyVerification(BaseModel):
    company_name: str
    target_site: Optional[str] = None
    site_reachable: bool
    site_title: Optional[str] = None
    has_career_page: bool
    has_free_email: bool
    is_spoofing: bool
    spoofing_risk: str
    agent_verdict: str
    ai_confidence: float
    findings: List[str]
    llm_powered: Optional[bool] = False

class SimilarReport(BaseModel):
    title: str
    similarity: float
    confirmed_fraud: bool

class AnalysisResponse(BaseModel):
    id: str
    final_score: int
    risk_label: str
    breakdown: ScoreBreakdown
    company_verification: CompanyVerification
    reasons: List[DetectionReason]
    similar_reports: List[SimilarReport]
    evaluated_at: str

class ReportRequest(BaseModel):
    analysis_id: Optional[str] = None
    posting_snippet: str
    reason: str
    user_id: Optional[str] = None

class FeedbackRequest(BaseModel):
    analysis_id: str
    is_correct: bool
    user_label: Optional[str] = None
    comment: Optional[str] = None
    user_id: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    role: Optional[str] = "user"

class UserResponse(BaseModel):
    id: str
    email: str
    role: str
    is_active: bool
    created_at: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
