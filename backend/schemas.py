from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class SourceItem(BaseModel):
    source_name: str
    url: str
    source_type: str

class OpportunityBase(BaseModel):
    id: str
    slug: str
    title: str
    organization: str
    department: Optional[str] = None
    government_level: str
    state: Optional[str] = None
    location: str
    category_tier: str
    vacancies_count: int
    vacancies_breakdown: Optional[Dict[str, int]] = None
    pay_level: str
    salary_range: str
    application_start_date: str
    application_deadline: str
    exam_date: Optional[str] = None
    days_remaining: int
    status: str
    visibility: str
    is_hidden_gem: bool = False
    hidden_gem_rationale: Optional[str] = None
    language_accessibility: str
    sources: List[SourceItem]
    last_verified_at: str
    verification_status: str = "Verified"
    recurrence_cycle: Optional[str] = "Every Year (Annual)"
    next_expected_cycle: Optional[str] = None
    cycle_frequency: Optional[str] = None
    sector: Optional[str] = None
    aliases: Optional[str] = None

class EligibilitySchema(BaseModel):
    min_age: int
    max_age: int
    age_relaxation_rules: Optional[Dict[str, int]] = None
    education_level: str
    degrees_accepted: List[str]
    min_percentage_required: Optional[float] = None
    experience_required_years: float = 0.0
    nationality_requirements: str = "Citizen of India"
    special_requirements: Optional[List[str]] = None

class ExamStructureSchema(BaseModel):
    stages: List[Dict[str, Any]]
    total_marks: Optional[int] = None
    negative_marking: str
    mode: str
    language_modes: List[str]

class CutoffSchema(BaseModel):
    historical_cutoffs: List[Dict[str, Any]]
    expected_cutoff: Dict[str, Any]

class PrepDossierSchema(BaseModel):
    syllabus_tree: List[Dict[str, Any]]
    pyq_collection: List[Dict[str, Any]]
    ranked_resources: Dict[str, Any]

class OpportunityDetail(OpportunityBase):
    eligibility: Optional[EligibilitySchema] = None
    exam_structure: Optional[ExamStructureSchema] = None
    cutoffs: Optional[CutoffSchema] = None
    prep_dossier: Optional[PrepDossierSchema] = None

class UserProfileRequest(BaseModel):
    age: int
    education_level: str
    degree: str
    category: str = "General/UR" # General/UR, OBC, SC, ST, EWS, PwD
    home_state: Optional[str] = "All India"
    preferred_states: Optional[List[str]] = []
    willing_to_relocate: bool = True
    preferred_category_tiers: Optional[List[str]] = []
    min_salary: Optional[int] = 0
    study_hours_per_day: Optional[int] = 4

class RecommendationMatch(BaseModel):
    opportunity: OpportunityBase
    match_score: int
    is_eligible: bool
    eligibility_reasons: List[str]
    preference_reasons: List[str]
    concerns: List[str]

class NotificationSchema(BaseModel):
    id: str
    opportunity_id: Optional[str] = None
    opportunity_title: Optional[str] = None
    title: str
    message: str
    alert_type: str
    priority: str = "Normal"
    created_at: str
    is_read: bool = False
