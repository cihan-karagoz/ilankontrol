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
    career_url: Optional[str] = None
    corporate_url: Optional[str] = None
    kariyer_search_url: Optional[str] = None
    linkedin_search_url: Optional[str] = None
    google_jobs_url: Optional[str] = None
    google_search_url: Optional[str] = None
    extracted_job_url: Optional[str] = None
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
    user_email: Optional[str] = None

class FeedbackRequest(BaseModel):
    analysis_id: str
    is_correct: bool
    user_label: Optional[str] = None
    comment: Optional[str] = None
    user_id: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class SendCodeRequest(BaseModel):
    email: str
    full_name: Optional[str] = None
    password: Optional[str] = None

class SendCodeResponse(BaseModel):
    status: str
    message: str
    email_sent: bool = True
    relay_code: Optional[str] = None
    dev_code: Optional[str] = None

class VerifyCodeRequest(BaseModel):
    email: str
    code: str

class ForgotPasswordRequest(BaseModel):
    email: str
    full_name: Optional[str] = None

class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str

class PasswordResetResponse(BaseModel):
    status: str
    message: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None
    role: Optional[str] = "user"
    verification_code: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    full_name: Optional[str] = None
    email: str
    role: str
    is_active: bool
    is_verified: Optional[bool] = True
    created_at: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class SaveHistoryRequest(BaseModel):
    id: Optional[str] = None
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    job_title: Optional[str] = None
    company_name: Optional[str] = None
    source_url: Optional[str] = None
    posting_text: str
    rule_score: float = 0
    ml_score: float = 0
    bert_score: Optional[float] = None
    final_score: float
    risk_label: str = "Low"
    company_verification: Optional[Dict[str, Any]] = None
    warnings: Optional[List[Dict[str, Any]]] = None
    model_version: Optional[str] = None
