from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import Opportunity
from backend.schemas import UserProfileRequest, RecommendationMatch, OpportunityBase

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations"])

EDUCATION_RANKS = {
    "10th Pass": 1,
    "12th Pass": 2,
    "Diploma": 3,
    "Graduate": 4,
    "Postgraduate": 5,
    "PhD": 6
}

@router.post("", response_model=List[RecommendationMatch])
def get_recommendations(profile: UserProfileRequest, db: Session = Depends(get_db)):
    opportunities = db.query(Opportunity).all()
    results: List[RecommendationMatch] = []

    user_edu_rank = EDUCATION_RANKS.get(profile.education_level, 4)

    for opp in opportunities:
        eligibility = opp.eligibility
        if not eligibility:
            continue

        score = 0
        is_eligible = True
        elig_reasons = []
        pref_reasons = []
        concerns = []

        # 1. Age Calculation with Category Relaxation
        category_relaxations = eligibility.age_relaxation_rules or {}
        cat_key = profile.category.replace("/", "_")
        
        relaxation = 0
        if "OBC" in profile.category:
            relaxation = category_relaxations.get("OBC", 3)
        elif "SC" in profile.category or "ST" in profile.category:
            relaxation = category_relaxations.get("SC_ST", 5)
        elif "PwD" in profile.category:
            relaxation = category_relaxations.get("PwD", 10)

        effective_max_age = eligibility.max_age + relaxation

        if profile.age < eligibility.min_age:
            is_eligible = False
            concerns.append(f"Under minimum age requirement (Min: {eligibility.min_age} years, Your age: {profile.age})")
        elif profile.age > effective_max_age:
            is_eligible = False
            concerns.append(f"Exceeds age limit (Max eligible: {effective_max_age} years with {profile.category} relaxation, Your age: {profile.age})")
        else:
            score += 35
            if relaxation > 0:
                elig_reasons.append(f"Age {profile.age} is eligible with {profile.category} relaxation (+{relaxation} yrs, max {effective_max_age})")
            else:
                elig_reasons.append(f"Age {profile.age} satisfies standard age bracket ({eligibility.min_age}–{eligibility.max_age} yrs)")

        # 2. Education Level Check
        required_edu_rank = EDUCATION_RANKS.get(eligibility.education_level, 4)
        if user_edu_rank < required_edu_rank:
            is_eligible = False
            concerns.append(f"Requires {eligibility.education_level} (You have: {profile.education_level})")
        else:
            score += 30
            elig_reasons.append(f"{profile.education_level} satisfies minimum {eligibility.education_level} requirement")

        # 3. Degree Specifics Check
        user_deg_lower = profile.degree.lower()
        accepted_lower = [d.lower() for d in (eligibility.degrees_accepted or [])]
        is_universal = any("any" in d or "graduation" in d or "degree" in d for d in accepted_lower)

        degree_matched = is_universal or any(
            deg in user_deg_lower or user_deg_lower in deg for deg in accepted_lower
        )

        if degree_matched:
            score += 15
            elig_reasons.append(f"Accepted degrees include '{', '.join(eligibility.degrees_accepted[:3])}'")
        else:
            score += 5
            concerns.append(f"Check degree specialization requirements ({', '.join(eligibility.degrees_accepted[:2])})")

        # 4. Location / State Preference Fit
        if opp.government_level == "Central" or profile.willing_to_relocate:
            score += 10
            pref_reasons.append(f"{opp.government_level} opportunity with All-India posting/eligibility")
        elif opp.state and profile.home_state and opp.state.lower() == profile.home_state.lower():
            score += 10
            pref_reasons.append(f"Located in your home state ({opp.state})")
        elif opp.state and profile.preferred_states and opp.state in profile.preferred_states:
            score += 10
            pref_reasons.append(f"Located in preferred state ({opp.state})")
        else:
            concerns.append(f"Job location is {opp.location} (State: {opp.state or 'Not specified'})")

        # 5. Language Compatibility
        if opp.language_accessibility == "Regional Language Required":
            if opp.state and profile.home_state and opp.state.lower() != profile.home_state.lower():
                score -= 15
                concerns.append(f"Regional language proficiency required for {opp.state}")
            else:
                score += 5
        else:
            score += 5
            pref_reasons.append("100% accessible in English and Hindi (No regional language barrier)")

        # 6. Hidden Gem Bonus
        if opp.is_hidden_gem:
            score += 5
            pref_reasons.append("💎 High-potential low-visibility gem with lower public hype")

        # Urgency check
        if opp.days_remaining <= 7:
            concerns.append(f"⚠️ Application closes soon: only {opp.days_remaining} days remaining!")

        final_score = min(max(score, 10 if is_eligible else 0), 99)

        results.append(
            RecommendationMatch(
                opportunity=OpportunityBase.model_validate(opp, from_attributes=True),
                match_score=final_score if is_eligible else min(final_score, 35),
                is_eligible=is_eligible,
                eligibility_reasons=elig_reasons,
                preference_reasons=pref_reasons,
                concerns=concerns
            )
        )

    # Sort primarily by eligible status, then by match score descending
    results.sort(key=lambda x: (x.is_eligible, x.match_score), reverse=True)
    return results
