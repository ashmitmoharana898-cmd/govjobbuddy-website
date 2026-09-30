from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from backend.database import get_db
from backend.models import Opportunity, EligibilityCriteria, ExamStructure, CutoffRecord, PreparationDossier
from backend.schemas import OpportunityBase, OpportunityDetail, PrepDossierSchema

router = APIRouter(prefix="/api/opportunities", tags=["Opportunities"])

@router.get("", response_model=List[OpportunityBase])
def list_opportunities(
    q: Optional[str] = Query(None, description="Search term for jobs, exams, organizations, or qualifications"),
    government_level: Optional[str] = Query(None, description="Central, State, PSU, Autonomous Body"),
    state: Optional[str] = Query(None, description="State filter"),
    category_tier: Optional[str] = Query(None, description="Group A, Group B, Group C"),
    education_level: Optional[str] = Query(None, description="Minimum education qualification"),
    language: Optional[str] = Query(None, description="Language accessibility"),
    is_hidden_gem: Optional[bool] = Query(None, description="Filter for hidden gems"),
    status: Optional[str] = Query(None, description="Application status"),
    deadline_within: Optional[int] = Query(None, description="Days remaining until deadline"),
    recurrence_cycle: Optional[str] = Query(None, description="Cycle filter: Every 6 Months, Every Year, Every 3 Months"),
    sector: Optional[str] = Query(None, description="Sector filter: Banking & Finance, Defence, Railways, etc."),
    sort_by: Optional[str] = Query("deadline", description="Sort order: deadline, vacancies, latest, exam_date"),
    db: Session = Depends(get_db)
):
    query = db.query(Opportunity)

    # Join with EligibilityCriteria if searching or filtering by education_level
    needs_eligibility_join = bool(education_level and education_level != "All")
    if needs_eligibility_join:
        query = query.join(Opportunity.eligibility)
        query = query.filter(EligibilityCriteria.education_level == education_level)

    # Search filter (matches job title, exam/org name, department, sector, aliases, location, state, cycle, or slug)
    if q and q.strip():
        search_filter = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Opportunity.title.ilike(search_filter),
                Opportunity.organization.ilike(search_filter),
                Opportunity.department.ilike(search_filter),
                Opportunity.sector.ilike(search_filter),
                Opportunity.aliases.ilike(search_filter),
                Opportunity.location.ilike(search_filter),
                Opportunity.state.ilike(search_filter),
                Opportunity.slug.ilike(search_filter),
                Opportunity.recurrence_cycle.ilike(search_filter),
                Opportunity.cycle_frequency.ilike(search_filter)
            )
        )

    # Sector filter
    if sector and sector != "All":
        query = query.filter(Opportunity.sector.ilike(f"%{sector}%"))

    # Specific criteria filters
    if government_level and government_level != "All":
        query = query.filter(Opportunity.government_level == government_level)

    if state and state != "All":
        query = query.filter(Opportunity.state == state)

    if category_tier and category_tier != "All":
        query = query.filter(Opportunity.category_tier == category_tier)

    if language and language != "All":
        query = query.filter(Opportunity.language_accessibility == language)

    if recurrence_cycle and recurrence_cycle != "All":
        if "6" in recurrence_cycle or "Bi-Annual" in recurrence_cycle:
            query = query.filter(Opportunity.recurrence_cycle.ilike("%6 Months%"))
        elif "3" in recurrence_cycle or "Quarterly" in recurrence_cycle:
            query = query.filter(Opportunity.recurrence_cycle.ilike("%3 Months%"))
        elif "Year" in recurrence_cycle or "Annual" in recurrence_cycle:
            query = query.filter(Opportunity.recurrence_cycle.ilike("%Year%"))
        else:
            query = query.filter(Opportunity.recurrence_cycle == recurrence_cycle)

    if is_hidden_gem is not None:
        query = query.filter(Opportunity.is_hidden_gem == is_hidden_gem)

    if status and status != "All":
        query = query.filter(Opportunity.status == status)

    if deadline_within is not None:
        query = query.filter(Opportunity.days_remaining <= deadline_within, Opportunity.days_remaining >= 0)

    # Sorting
    if sort_by == "vacancies":
        query = query.order_by(Opportunity.vacancies_count.desc())
    elif sort_by == "latest":
        query = query.order_by(Opportunity.application_start_date.desc())
    elif sort_by == "exam_date":
        query = query.order_by(Opportunity.exam_date.asc().nullslast())
    else: # default: deadline
        query = query.order_by(Opportunity.days_remaining.asc())

    return query.all()

@router.get("/{opportunity_id}", response_model=OpportunityDetail)
def get_opportunity_detail(opportunity_id: str, db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(
        or_(Opportunity.id == opportunity_id, Opportunity.slug == opportunity_id)
    ).first()

    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    return opp

@router.get("/{opportunity_id}/prep", response_model=PrepDossierSchema)
def get_opportunity_prep_dossier(opportunity_id: str, db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(
        or_(Opportunity.id == opportunity_id, Opportunity.slug == opportunity_id)
    ).first()

    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    if not opp.prep_dossier:
        raise HTTPException(status_code=404, detail="Preparation dossier not available for this opportunity")

    return opp.prep_dossier
