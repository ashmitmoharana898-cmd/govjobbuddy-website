from sqlalchemy import Column, String, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from backend.database import Base

class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(String, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True)
    title = Column(String, index=True)
    organization = Column(String, index=True)
    department = Column(String, nullable=True)
    government_level = Column(String, index=True) # Central, State, PSU, Autonomous Body
    state = Column(String, index=True, nullable=True)
    location = Column(String)
    category_tier = Column(String, index=True) # Group A, Group B, Group C
    vacancies_count = Column(Integer)
    vacancies_breakdown = Column(JSON, nullable=True)
    pay_level = Column(String)
    salary_range = Column(String)
    application_start_date = Column(String)
    application_deadline = Column(String, index=True)
    exam_date = Column(String, nullable=True)
    days_remaining = Column(Integer)
    status = Column(String, index=True)
    visibility = Column(String, index=True) # High, Medium, Low
    is_hidden_gem = Column(Boolean, default=False, index=True)
    hidden_gem_rationale = Column(Text, nullable=True)
    language_accessibility = Column(String, index=True) # English/Hindi Accessible, Regional Language Required
    sources = Column(JSON) # List of {source_name, url, source_type}
    last_verified_at = Column(String)
    verification_status = Column(String, default="Verified")
    recurrence_cycle = Column(String, index=True, default="Every Year (Annual)") # "Every 6 Months (Bi-Annual)", "Every Year (Annual)", "Every 3 Months (Quarterly)", "Periodic / Multi-Year"
    next_expected_cycle = Column(String, nullable=True) # e.g. "Next notification expected: Sep 2026"
    cycle_frequency = Column(String, nullable=True) # e.g. "Twice every year (April & September cycles)"
    sector = Column(String, index=True, nullable=True) # Banking & Finance, Defence, Railways, Science & Research, Civil & Administrative, etc.
    aliases = Column(String, nullable=True) # Short acronyms and aliases e.g. "RBI, Reserve Bank of India"


    # Relationships
    eligibility = relationship("EligibilityCriteria", back_populates="opportunity", uselist=False, cascade="all, delete-orphan")
    exam_structure = relationship("ExamStructure", back_populates="opportunity", uselist=False, cascade="all, delete-orphan")
    cutoffs = relationship("CutoffRecord", back_populates="opportunity", uselist=False, cascade="all, delete-orphan")
    prep_dossier = relationship("PreparationDossier", back_populates="opportunity", uselist=False, cascade="all, delete-orphan")


class EligibilityCriteria(Base):
    __tablename__ = "eligibility_criteria"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String, ForeignKey("opportunities.id", ondelete="CASCADE"), unique=True)
    min_age = Column(Integer)
    max_age = Column(Integer)
    age_relaxation_rules = Column(JSON) # e.g. {"OBC": 3, "SC_ST": 5, "PwD": 10}
    education_level = Column(String) # 10th, 12th, Diploma, Graduate, Postgraduate, PhD
    degrees_accepted = Column(JSON) # list of strings
    min_percentage_required = Column(Float, nullable=True)
    experience_required_years = Column(Float, default=0.0)
    nationality_requirements = Column(String, default="Citizen of India")
    special_requirements = Column(JSON, nullable=True)

    opportunity = relationship("Opportunity", back_populates="eligibility")


class ExamStructure(Base):
    __tablename__ = "exam_structures"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String, ForeignKey("opportunities.id", ondelete="CASCADE"), unique=True)
    stages = Column(JSON) # list of stages
    total_marks = Column(Integer, nullable=True)
    negative_marking = Column(String)
    mode = Column(String) # CBT, Pen & Paper, Hybrid
    language_modes = Column(JSON) # ["English", "Hindi"]

    opportunity = relationship("Opportunity", back_populates="exam_structure")


class CutoffRecord(Base):
    __tablename__ = "cutoffs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String, ForeignKey("opportunities.id", ondelete="CASCADE"), unique=True)
    historical_cutoffs = Column(JSON) # list of {year, stage, category_scores, official_source_url}
    expected_cutoff = Column(JSON) # {label, estimated_range, rationale, factors_considered}

    opportunity = relationship("Opportunity", back_populates="cutoffs")


class PreparationDossier(Base):
    __tablename__ = "preparation_dossiers"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String, ForeignKey("opportunities.id", ondelete="CASCADE"), unique=True)
    syllabus_tree = Column(JSON) # hierarchical: Stage -> Paper -> Subject -> Topic -> Subtopics
    pyq_collection = Column(JSON) # list of PYQ objects
    ranked_resources = Column(JSON) # best_overall, best_free, best_youtube, best_book, best_mock

    opportunity = relationship("Opportunity", back_populates="prep_dossier")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, index=True)
    opportunity_id = Column(String, nullable=True, index=True)
    opportunity_title = Column(String, nullable=True)
    title = Column(String)
    message = Column(Text)
    alert_type = Column(String, index=True) # Deadline, New Vacancy, Hidden Gem, Admit Card, Verification
    priority = Column(String, default="Normal") # Urgent, Normal
    created_at = Column(String)
    is_read = Column(Boolean, default=False)
