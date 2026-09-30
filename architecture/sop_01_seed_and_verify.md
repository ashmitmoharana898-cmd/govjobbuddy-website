# SOP-01: Ingestion, Seeding & Source Verification Pipeline

## Objective
Establish a reliable, verifiable ingestion mechanism for Indian government job opportunities (Central, State, PSU, Autonomous bodies, and low-visibility gems). Ensure all opportunities have verified primary sources, distinct official/expected cutoffs, and updated audit timestamps.

## Inputs
- Curated opportunity dataset (`data/opportunities_seed.json` or inline seed definitions in `tools/seed_database.py`)
- Official URLs (e.g. UPSC `upsc.gov.in`, SSC `ssc.gov.in`, CSIR `csir.res.in`, BIS `bis.gov.in`, DRDO `rac.gov.in`, ASRB `asrb.org.in`)

## Step-by-Step Logic
1. **Schema Validation:** Verify that incoming records satisfy the `Opportunity` schema in `GEMINI.md`.
2. **Language Accessibility Classification:**
   - Default: `English/Hindi Accessible`.
   - If regional language paper is compulsory: assign `Regional Language Required` and exclude from default feed without toggle.
3. **Visibility Classification:**
   - `High`: Marquee exams (UPSC CSE, SSC CGL, RRB NTPC, IBPS PO).
   - `Medium`: State PSCs, large PSU recruitments (BHEL, IOCL, FCI).
   - `Low` (`is_hidden_gem=True`): Autonomous councils, departmental direct recruitments, research bodies with high pay and low coverage. Provide explicit `hidden_gem_rationale`.
4. **Source Verification & Audit:**
   - Execute `tools/verify_sources.py` to ping source URLs with HTTP HEAD/GET requests.
   - Record response status code (200, 301, 404).
   - Update `last_verified_at` with ISO-8601 UTC timestamp and set `verification_status="Verified"`.
5. **Database Upsert:**
   - Upsert records into SQLite table `opportunities`, `eligibility_criteria`, `exam_structures`, `cutoffs`, and `preparation_dossiers`.

## Expected Output
A populated and updated SQLite database (`backend/govjobbuddy.db`) containing 25+ verified opportunities with complete relational models.
