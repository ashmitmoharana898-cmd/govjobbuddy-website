# task_plan.md - GovJobBuddy B.L.A.S.T. Roadmap

## 🎯 North Star
Build the premier India Government Jobs & Competitive Exam Research Platform with deep discovery for marquee and lesser-known vacancies, verifiable sources, official vs. expected cutoffs, one-click preparation research, and personalized eligibility matching.

---

## 🟢 Protocol 0: Initialization & Hard Gate
- [x] Create project memory: `GEMINI.md`, `task_plan.md`, `findings.md`, `progress.md`
- [x] Answer 5 Discovery Questions with user confirmation
- [x] Define strict JSON schemas in `GEMINI.md`
- [x] User approval of implementation plan & blueprint

---

## 🏗️ Phase 1: B - Blueprint (Research & Specs)
- [x] Research Indian recruitment bodies (UPSC, SSC, State PSCs, DRDO, BIS, ISRO, NIELIT, autonomous councils)
- [x] Map Category A/B/C roles, exam stages, and gazette publication patterns
- [x] Formulate English/Hindi accessibility and regional language taxonomy
- [x] Define detailed schema for Opportunities, Eligibility, Preparation Dossiers, and Cutoffs in `GEMINI.md`
- [x] Formalize Implementation Plan in artifact and obtain user approval

---

## ⚡ Phase 2: L - Link (Connectivity & Foundation Setup)
- [x] Scaffold FastAPI backend (`backend/`) and initialize virtual environment
- [x] Set up SQLite database with SQLAlchemy models matching `GEMINI.md` schemas
- [x] Scaffold React + Vite frontend (`frontend/`) with PWA and Lucide icons
- [x] Create connectivity health-check endpoint (`GET /api/health`) and verify front-to-back link

---

## ⚙️ Phase 3: A - Architect (A.N.T. 3-Layer Build)
- [x] **Layer 1: Architecture (SOPs in `architecture/`)**
  - [x] `sop_01_seed_and_verify.md`: Ingesting verified marquee & hidden gem opportunities
  - [x] `sop_02_eligibility_matching.md`: Profile matching and rule-based recommendation logic
  - [x] `sop_03_prep_dossier_builder.md`: Syllabus hierarchy, PYQ indexing, and resource ranking
- [x] **Layer 2: Navigation & API Services (`backend/`)**
  - [x] Opportunity search, filter, and pagination endpoints
  - [x] Deep opportunity & exam dossier endpoints
  - [x] Personalized match scoring engine
  - [x] Notification feed and live verification sync runner
- [x] **Layer 3: Tools & Ingestion (`tools/`)**
  - [x] `seed_database.py`: Pre-populate 14+ deeply researched, verified Central/State/Hidden Gem jobs
  - [x] `verify_sources.py`: Tool to ping official sources, verify links, and update verification audit logs
  - [x] `check_deadlines.py`: Tool to calculate days remaining and update status flags (Deadline Approaching, etc.)

---

## ✨ Phase 4: S - Stylize (Responsive Web App / PWA)
- [x] **Design System:** Implement modern "Gov-Intelligence" theme in `index.css` (Deep Slate/Navy, Gold/Emerald accents, glassmorphic badges, light/dark mode)
- [x] **Main Dashboard:** Clean discovery feed, urgent deadline ticker, "Hidden Gems 💎" spotlight, multi-criteria filter drawer
- [x] **Exam / Job Deep-Dive Page:** Progressive disclosure of official metadata, eligibility matrix, multi-year cutoffs (Official vs Estimated), official notification PDF links
- [x] **Interactive Prep Cockpit (`START PREPARATION`):**
  - [x] Hierarchical syllabus tree with weightage badges & progress checkboxes
  - [x] PYQ repository with download links & pattern analysis
  - [x] Ranked study material tiers (Best Overall, Free, YouTube, Books)
  - [x] Custom study schedule generator (30/60/90/180 days)
- [x] **Personalized Hub (`My GovJob Hub`):** Profile wizard, match scoring, personalized deadline radar, and saved preparation roadmaps
- [x] **Alerts & Notification Drawer:** Bell icon, category filters, mark-as-read, desktop notification permissions
- [x] **PWA Configuration:** Web app manifest, service worker caching, and install prompt

---

## 🛰️ Phase 5: T - Trigger (Testing, Validation & Delivery)
- [x] Run full automated backend test suite (API endpoints, schema validation, match scoring - 6/6 passed)
- [x] Run tool scripts (`seed_database.py`, `check_deadlines.py`)
- [x] Build production assets and verify zero compile errors (634ms build)
- [x] Live servers running (Backend: `http://127.0.0.1:8000`, Frontend: `http://localhost:5173`)
- [x] Document operation handbook and walkthrough in `walkthrough.md`
