# SOP-02: Eligibility Matching & Recommendation Engine

## Objective
Compute accurate, explainable compatibility scores between a user's profile and government job opportunities across India, strictly enforcing statutory age relaxations, educational degrees, state reservations, and language constraints.

## Inputs
- `UserProfile` payload:
  - `age`: integer (e.g., 27)
  - `education_level`: e.g. "Graduate", "Postgraduate", "12th Pass"
  - `degree`: e.g. "B.Tech Computer Science", "B.Com", "B.Sc Physics", "Any Graduate"
  - `category`: "General/UR", "OBC", "SC", "ST", "EWS", "PwD"
  - `home_state`: e.g. "Delhi", "Uttar Pradesh", "Bihar"
  - `preferred_states`: list of strings
  - `willing_to_relocate`: boolean
  - `preferred_category_tiers`: ["Group A", "Group B", "Group C"]
  - `min_salary`: number
  - `study_hours_per_day`: number
- All active `Opportunity` and `Eligibility` records in SQLite.

## Step-by-Step Logic
1. **Age Invariant Check:**
   - Compute effective max age: `base_max_age + age_relaxation_rules.get(category, 0)`.
   - If `user.age < min_age` or `user.age > effective_max_age`:
     - Disqualify or flag with zero eligibility match.
2. **Education Qualification Check:**
   - Verify if `user.education_level >= opportunity.education_level`.
   - Check if `user.degree` matches `degrees_accepted` (accounting for "Any Graduate", "Any Degree", or specialized engineering/science degrees).
3. **Language Compatibility:**
   - If opportunity is `Regional Language Required` and does not match user's native states: penalize or filter out unless user explicitly opted into regional language exams.
4. **Preference Scoring (0 to 100):**
   - Eligibility Match: 40%
   - Location / Relocation Fit: 20%
   - Group Tier (A/B/C) match: 15%
   - Salary preference match: 15%
   - Hidden Gem bonus (surfacing high-potential opportunities): 10%
5. **Explainability Generation:**
   - Output explicit reasons:
     - `eligibility_reasons`: ["Age 27 is within OBC relaxed limit (33)", "Degree B.Tech satisfies Graduate requirement"]
     - `preference_reasons`: ["Central govt post matching Pan-India relocation preference", "Group A Level 10 gazetted cadre"]
     - `concerns`: ["Negative marking of 0.33 applies in Tier 1", "Application deadline in 12 days"]

## Expected Output
Ranked list of opportunities with calculated match score (percentage), eligibility boolean, and transparent rationale list.
