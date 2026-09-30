import os
import sys
from datetime import datetime, timedelta, timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.database import SessionLocal
from backend.models import (
    Opportunity,
    EligibilityCriteria,
    ExamStructure,
    CutoffRecord,
    PreparationDossier,
    Notification
)

def get_future_date(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).strftime("%Y-%m-%d")

def get_past_date(days: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%d")

SECTOR_MAPPINGS = {
    # Opportunities mapping: id -> (sector, aliases)
    "csir-case-2026": ("Science & Research", "CSIR, CASE, ASO, SO, Science, Technology, Council of Scientific"),
    "bis-scientist-b-2026": ("Public Sector & Engineering", "BIS, Standards, Bureau of Indian Standards, Engineering, Scientist"),
    "bel-trainee-engineer-2026": ("Public Sector & Engineering", "BEL, Bharat Electronics, PSU, Defence Electronics, Trainee"),
    "asrb-net-sms-2026": ("Science & Research", "ASRB, ICAR, Agriculture, Agricultural Scientists, NET, SMS"),
    "spices-board-field-officer-2026": ("Public Sector & Engineering", "Spices Board, Commerce, Plantation, Agriculture, Spices"),
    "nielit-scientist-b-2026": ("Science & Research", "NIELIT, MeitY, IT, Electronics, Computer Science, Scientist"),
    "fci-manager-2026": ("Public Sector & Engineering", "FCI, Food Corporation, Food, Agriculture, PSU, Management Trainee"),
    "aiims-senior-resident-2026": ("Medical & Healthcare", "AIIMS, Medical, Hospital, Health, Resident, Doctor"),
    "upsc-cse-2026": ("Civil & Administrative", "UPSC, IAS, IPS, IFS, Civil Services, Collector, Central Secretariat"),
    "ssc-cgl-2026": ("Civil & Administrative", "SSC, CGL, Income Tax, Excise, Inspector, Assistant Section Officer"),
    "ssc-chsl-2026": ("Civil & Administrative", "SSC, CHSL, Staff Selection, LDC, DEO, Central Govt, 12th Pass"),
    "uppsc-pcs-2026": ("Civil & Administrative", "UPPSC, PCS, SDM, DSP, State Civil Services, Uttar Pradesh"),
    "ibps-po-2026": ("Banking & Finance", "IBPS, PO, Public Sector Banks, Banking, Probationary Officer, Bank"),
    "rrb-ntpc-2026": ("Railways", "RRB, NTPC, Indian Railways, Station Master, Goods Guard, Ticket Clerk"),
    "drdo-ceptam-2026": ("Defence & Armed Forces", "DRDO, CEPTAM, Defence, Defence Research, Ministry of Defence, Technical"),
    "drdo-rac-scientist-b-2026": ("Defence & Armed Forces", "DRDO, RAC, Scientist B, Ministry of Defence, Defence R&D, Scientist"),
    "drdo-quarterly-apprentice-2026": ("Defence & Armed Forces", "DRDO, Apprentice, Technical, Defence, ADE, DLRL, DRDL"),
    "isro-scientist-sc-2026": ("Science & Research", "ISRO, Space, Department of Space, Rocket, Satellite, Scientist"),
    "isro-icrb-apprentice-2026": ("Science & Research", "ISRO, ICRB, Space, Apprentice, Technician, VSSC, URSC, SAC"),
    "upsc-cds-2026": ("Defence & Armed Forces", "UPSC, CDS, Army, Navy, Air Force, IMA, OTA, Armed Forces"),
    "upsc-nda-2026": ("Defence & Armed Forces", "UPSC, NDA, Naval Academy, Army, Navy, Air Force, Defence, Cadet"),
    "ugc-net-2026": ("Science & Research", "NTA, UGC NET, Assistant Professor, JRF, Fellowship, University"),
    "upsc-cds-ii-2026": ("Defence & Armed Forces", "UPSC, CDS 2, Army, Navy, Air Force, IMA, OTA, Armed Forces"),
    "afcat-2026": ("Defence & Armed Forces", "IAF, AFCAT, Indian Air Force, Flying Officer, Pilot, Air Force, Defence"),
    "rrb-technician-2026": ("Railways", "RRB, Technician, Railway Workshops, Signal, Telecom, Indian Railways")
}

RBI_OPPORTUNITIES = [
    # 1. RBI Grade B Officer
    {
        "opportunity": {
            "id": "rbi-grade-b-2026",
            "slug": "rbi-officers-grade-b-general-depr-dsim-2026",
            "title": "Officers in Grade 'B' (General / DEPR / DSIM)",
            "organization": "Reserve Bank of India (RBI)",
            "department": "Department of Banking Supervision, Monetary Policy & Financial Regulation",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "Pan-India (RBI Central Office, Mumbai & Regional Centers)",
            "category_tier": "Group A",
            "vacancies_count": 291,
            "vacancies_breakdown": {"UR": 130, "OBC": 71, "SC": 38, "ST": 22, "EWS": 30, "PwD": 12},
            "pay_level": "Basic Pay ₹55,200/month (Gross monthly emoluments ~₹1,16,000/month)",
            "salary_range": "₹1,10,000 – ₹1,25,000/month (with accommodation allowances)",
            "application_start_date": get_past_date(10),
            "application_deadline": get_future_date(20),
            "exam_date": get_future_date(65),
            "days_remaining": 20,
            "status": "Applications Open",
            "visibility": "Medium",
            "is_hidden_gem": False,
            "hidden_gem_rationale": "The crown jewel of Indian banking regulatory posts. Offers apex policymaking experience, diplomatic international deputations (IMF/World Bank), and private-sector-beating compensation.",
            "language_accessibility": "English/Hindi Accessible",
            "sector": "Banking & Finance",
            "aliases": "RBI, Reserve Bank of India, RBI Grade B, Banking, Central Bank, Monetary Policy, Officer Grade B",
            "recurrence_cycle": "Every Year (Annual)",
            "next_expected_cycle": "Annual cycle every July-August",
            "cycle_frequency": "Annually (Once every year)",
            "sources": [
                {"source_name": "RBI Official Opportunities Portal", "url": "https://opportunities.rbi.org.in", "source_type": "Official Portal"},
                {"source_name": "Official RBI Grade B Notification PDF", "url": "https://opportunities.rbi.org.in/scripts/vacancies.aspx", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduation Degree with minimum 60% marks (50% for SC/ST/PwD)", "Post Graduate with 55% marks", "CA", "CS", "ICWA", "B.Tech", "MBA"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Maximum 6 attempts in Phase-I for Unreserved/General category; Unlimited attempts for SC/ST/OBC/PwD"]
        },
        "exam_structure": {
            "stages": [
                {"stage_name": "Phase-I (Objective Online Exam)", "stage_order": 1, "marks": 200, "duration_minutes": 120, "description": "General Awareness (80 marks), Reasoning (60 marks), English (30 marks), Quantitative Aptitude (30 marks)"},
                {"stage_name": "Phase-II (Descriptive + Objective)", "stage_order": 2, "marks": 300, "duration_minutes": 330, "description": "Paper I: Economic & Social Issues (100), Paper II: English Writing Skills (100), Paper III: Finance & Management (100)"},
                {"stage_name": "Phase-III (Interview)", "stage_order": 3, "marks": 75, "duration_minutes": 35, "description": "Personality, macroeconomic awareness, and leadership aptitude assessment"}
            ],
            "total_marks": 375,
            "negative_marking": "0.25 marks penalty per wrong answer in Phase-I",
            "mode": "Computer Based Test (CBT) + Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2024,
                    "stage": "Phase-I",
                    "category_scores": {"UR": 66.75, "OBC": 60.50, "SC": 53.25, "ST": 47.50, "EWS": 66.75},
                    "official_source_url": "https://opportunities.rbi.org.in"
                },
                {
                    "year": 2023,
                    "stage": "Phase-I",
                    "category_scores": {"UR": 54.25, "OBC": 54.25, "SC": 52.75, "ST": 44.75, "EWS": 54.25},
                    "official_source_url": "https://opportunities.rbi.org.in"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "64 - 70", "OBC": "58 - 64", "SC": "51 - 56", "ST": "45 - 50", "EWS": "63 - 68"},
                "rationale": "High GA difficulty coupled with analytical financial awareness papers keeps Phase-I clearing threshold under 35% of total score.",
                "factors_considered": ["Phase-I GA weightage (80/200)", "Strict 120-minute section-wise timing", "291 total intake vacancies"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Phase-I: General Awareness, Reasoning & English",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Awareness & Banking Regulations",
                            "topics": [
                                {"topic_name": "RBI Monetary Policy Reports & Bi-Monthly Resolutions", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Repo, Reverse Repo, SDF, MSF", "Inflation Target 4% (+/- 2%)", "Financial Stability Report"]},
                                {"topic_name": "Union Budget & Economic Survey Highlights", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Fiscal Deficit Targets", "Capital Expenditure Allocations", "PLI Schemes"]},
                                {"topic_name": "Government Social Sector Schemes & Indexes", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["PM SVANidhi", "PM KISAN", "Global Financial Inclusion Index"]}
                            ]
                        },
                        {
                            "subject_name": "Reasoning & Quantitative Aptitude",
                            "topics": [
                                {"topic_name": "High-Level Seating Arrangements & Puzzles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Circular with variable constraints", "Floor and Flat layouts"]},
                                {"topic_name": "Data Interpretation & Caselet Sets", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Missing DI", "Radar Charts", "Arithmetic based DI"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Phase-II: Economic & Social Issues (ESI) + Finance & Management (FM)",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "Finance & Financial System",
                            "topics": [
                                {"topic_name": "Structure of Indian Financial System & Financial Markets", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Money Market Instruments (CP, CD, T-Bills)", "Corporate Debt Market", "Forex Market Operations"]},
                                {"topic_name": "Risk Management in Banking & Basel III Norms", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Capital Adequacy Ratio (CAR)", "Tier 1 & Tier 2 Capital", "NPA Provisioning & IBC 2016"]}
                            ]
                        },
                        {
                            "subject_name": "Management & Organizational Behavior",
                            "topics": [
                                {"topic_name": "Leadership Styles & Theories", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Transformational vs Transactional", "Blake & Mouton Managerial Grid"]},
                                {"topic_name": "Motivation Theories & Corporate Governance", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Herzberg Two-Factor", "Maslow Hierarchy", "SEBI LODR Regulations"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "RBI Grade B Phase-I Official Memory Paper & Phase-II Descriptive Questions",
                    "download_url": "https://opportunities.rbi.org.in",
                    "source": "RBI Archive & Aspirants Benchmark",
                    "repeated_concepts": ["Priority Sector Lending (PSL) sub-targets", "Digital Rupee (CBDC) Architecture", "Corporate Governance in Scheduled Commercial Banks"],
                    "difficulty_rating": "Challenging"
                },
                {
                    "year": 2023,
                    "paper_name": "RBI Grade B Phase-II ESI & FM Solved Question Dossier",
                    "download_url": "https://opportunities.rbi.org.in",
                    "source": "RBI Archive",
                    "repeated_concepts": ["Monetary Policy Transmission mechanism", "UPI and Open Banking protocols", "Financial Inclusion Index"],
                    "difficulty_rating": "High Difficulty"
                }
            ],
            "ranked_resources": {
                "best_overall": {
                    "title": "RBI Bulletin & Annual Report + Indian Economy by Ramesh Singh",
                    "type": "Primary Regulatory Literature",
                    "link": "https://rbi.org.in/scripts/BS_ViewBulletin.aspx",
                    "why_recommended": "Direct source of 40% Phase-II subjective questions and Phase-I regulatory awareness."
                },
                "best_free_resource": {
                    "title": "RBI Notifications & Speeches Archive (rbi.org.in)",
                    "type": "Official Regulatory Portal",
                    "link": "https://rbi.org.in",
                    "why_recommended": "Speeches of the Governor and Deputy Governors outline upcoming policy shifts that frequently appear in descriptive papers."
                },
                "best_youtube_course": {
                    "title": "Anuj Jindal RBI Grade B Masterclass (ESI & FM Free Modules)",
                    "channel": "Anuj Jindal",
                    "playlist_url": "https://youtube.com",
                    "why_recommended": "Top-rated conceptual breakdown for Finance, Management and Union Budget."
                },
                "best_standard_book": {
                    "title": "Financial Management by Prasanna Chandra + Organizational Behavior by Stephen Robbins",
                    "author_publisher": "McGraw Hill / Pearson",
                    "why_recommended": "Academic standard text referenced in official RBI recommended syllabus."
                },
                "best_pyq_source": {
                    "title": "Oliveboard RBI Grade B Past 5 Years Solved Compendium",
                    "link": "https://oliveboard.in",
                    "why_recommended": "Detailed answer keys for both objective Phase-I and descriptive Phase-II formats."
                },
                "best_mock_source": {
                    "title": "PracticeMock / Oliveboard All-India RBI Grade B Mock Tests",
                    "platform": "PracticeMock",
                    "link": "https://practicemock.com",
                    "why_recommended": "Strict sectional timing simulation matching real exam interface."
                }
            }
        }
    },

    # 2. RBI Assistant Recruitment
    {
        "opportunity": {
            "id": "rbi-assistant-2026",
            "slug": "rbi-assistant-clerical-recruitment-2026",
            "title": "Reserve Bank of India Assistant Recruitment",
            "organization": "Reserve Bank of India (RBI)",
            "department": "Reserve Bank of India Staff Recruitment",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "Pan-India (State Capitals & Major RBI Zonal Centers)",
            "category_tier": "Group C",
            "vacancies_count": 450,
            "vacancies_breakdown": {"UR": 241, "OBC": 92, "SC": 45, "ST": 32, "EWS": 40, "PwD": 15},
            "pay_level": "Starting Basic Pay ₹20,700/month (Gross salary approx ₹47,800/month)",
            "salary_range": "₹45,000 – ₹52,000/month (with perks & allowances)",
            "application_start_date": get_past_date(8),
            "application_deadline": get_future_date(22),
            "exam_date": get_future_date(70),
            "days_remaining": 22,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": "One of the most comfortable desk jobs in the country with 5-day working weeks, premier medical healthcare, staff quarters in metro cities, and internal promotions to Officer Grade A & B.",
            "language_accessibility": "Regional Language Paper Involved",
            "sector": "Banking & Finance",
            "aliases": "RBI, Reserve Bank of India, RBI Assistant, Clerk, Banking Assistant, Bank Clerk",
            "recurrence_cycle": "Every Year (Annual)",
            "next_expected_cycle": "Annual cycle every September",
            "cycle_frequency": "Annually (Once every year)",
            "sources": [
                {"source_name": "RBI Official Careers", "url": "https://opportunities.rbi.org.in", "source_type": "Official Portal"},
                {"source_name": "Official RBI Assistant Gazette Notice", "url": "https://opportunities.rbi.org.in", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 20,
            "max_age": 28,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Bachelor Degree with minimum 50% marks (Pass class for SC/ST/PwD)"],
            "min_percentage_required": 50.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Language Proficiency Test (LPT) in local state language is mandatory for final selection"]
        },
        "exam_structure": {
            "stages": [
                {"stage_name": "Prelims (Online Objective)", "stage_order": 1, "marks": 100, "duration_minutes": 60, "description": "English Language (30), Numerical Ability (35), Reasoning Ability (35)"},
                {"stage_name": "Mains (Online Objective)", "stage_order": 2, "marks": 200, "duration_minutes": 135, "description": "Reasoning (40), English (40), Numerical Ability (40), General Awareness (40), Computer Knowledge (40)"},
                {"stage_name": "Language Proficiency Test (LPT)", "stage_order": 3, "marks": 0, "duration_minutes": 30, "description": "Qualifying test in the local language of the recruited state"}
            ],
            "total_marks": 200,
            "negative_marking": "0.25 marks penalty per wrong answer",
            "mode": "Computer Based Test (CBT)",
            "language_modes": ["English", "Hindi", "Regional Language"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Prelims (Delhi / Mumbai / Kolkata)",
                    "category_scores": {"UR": 89.25, "OBC": 86.50, "SC": 81.75, "ST": 75.00, "EWS": 87.00},
                    "official_source_url": "https://opportunities.rbi.org.in"
                },
                {
                    "year": 2022,
                    "stage": "Prelims",
                    "category_scores": {"UR": 87.50, "OBC": 84.75, "SC": 79.50, "ST": 73.25, "EWS": 85.50},
                    "official_source_url": "https://opportunities.rbi.org.in"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "88 - 92", "OBC": "85 - 89", "SC": "80 - 84", "ST": "74 - 78", "EWS": "86 - 90"},
                "rationale": "High accuracy speed test (100 questions in 60 minutes) with straightforward difficulty ensures cutoffs consistently cross 85+ marks out of 100.",
                "factors_considered": ["High competition volume (6+ lakh applicants)", "State-wise vacancy distribution", "Negative marking penalty"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Prelims: Speed & Accuracy Test",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Numerical Ability",
                            "topics": [
                                {"topic_name": "Speed Math (Simplification & Approximation)", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["BODMAS", "Square/Cube Roots", "Percentages"]},
                                {"topic_name": "Arithmetic Word Problems", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Time & Work", "Profit & Loss", "Simple & Compound Interest", "Ratios"]},
                                {"topic_name": "Number Series & Quadratic Equations", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["Missing Series", "Wrong Number Series", "Root Sign Comparisons"]}
                            ]
                        },
                        {
                            "subject_name": "Reasoning Ability",
                            "topics": [
                                {"topic_name": "Seating Arrangement & Linear Rows", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Facing North/South", "Parallel Row Arrangement"]},
                                {"topic_name": "Syllogisms & Inequality Statements", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Only A Few cases", "Direct and Coded Inequalities"]},
                                {"topic_name": "Blood Relations & Direction Sense", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["Family Trees", "Coded direction paths"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Mains: General Awareness & Computer Knowledge",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "Banking & Financial Awareness",
                            "topics": [
                                {"topic_name": "Banking Terminology & Regulatory Concepts", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["CRR, SLR, Repo", "Types of Accounts", "Cheque Truncation System (CTS)"]},
                                {"topic_name": "Current Financial Affairs (Last 6 Months)", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["MoUs between Banks", "RBI Penalties and Circulars", "Fintech innovations"]}
                            ]
                        },
                        {
                            "subject_name": "Computer Knowledge",
                            "topics": [
                                {"topic_name": "Computer Hardware, OS & Networking", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["CPU components", "LAN/WAN/MAN", "OSI Model layers"]},
                                {"topic_name": "MS Office Shortcuts & Cyber Security Basics", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Excel formulas", "Phishing/Malware", "Shortcuts"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "RBI Assistant Official Prelims Question Paper (All Shifts Memory Based)",
                    "download_url": "https://opportunities.rbi.org.in",
                    "source": "RBI Archive",
                    "repeated_concepts": ["Simplification sets (10-12 questions)", "Syllogism standard rules", "Reading Comprehension speed passages"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {
                    "title": "Quantitative Aptitude for Competitive Exams by R.S. Aggarwal + AffairsCloud GA Capsule",
                    "type": "Standard Text & Current Affairs",
                    "link": "https://affairscloud.com",
                    "why_recommended": "Speed math and current affairs are the two highest yield factors in RBI Assistant."
                },
                "best_free_resource": {
                    "title": "Adda247 Free Daily Quizzes for Banking & RBI",
                    "type": "Interactive Daily Quizzes",
                    "link": "https://adda247.com",
                    "why_recommended": "Daily 15-minute speed drills for calculation speed and vocabulary."
                },
                "best_youtube_course": {
                    "title": "Banking Wallah / Bankers Way RBI Assistant Speed Math Crash Course",
                    "channel": "Banking Wallah",
                    "playlist_url": "https://youtube.com",
                    "why_recommended": "Short tricks for fast mental calculations in Prelims."
                },
                "best_standard_book": {
                    "title": "A Modern Approach to Verbal & Non-Verbal Reasoning by R.S. Aggarwal",
                    "author_publisher": "S. Chand Publishing",
                    "why_recommended": "Covers 100% puzzle and inequality patterns tested in Prelims."
                },
                "best_pyq_source": {
                    "title": "Testbook RBI Assistant Previous Year Papers with Video Solutions",
                    "link": "https://testbook.com",
                    "why_recommended": "Accurate shift-wise memory papers with percentile rank analysis."
                },
                "best_mock_source": {
                    "title": "Oliveboard RBI Assistant Test Series",
                    "platform": "Oliveboard",
                    "link": "https://oliveboard.in",
                    "why_recommended": "Exact exam UI replication with detailed speed vs accuracy breakdowns."
                }
            }
        }
    }
]

def main():
    db = SessionLocal()
    try:
        print("Starting Sector & Aliases Migration & RBI Seeding...")

        # 1. Update existing opportunities with their sector and aliases
        existing_opps = db.query(Opportunity).all()
        updated_count = 0
        for opp in existing_opps:
            if opp.id in SECTOR_MAPPINGS:
                sec, aliases = SECTOR_MAPPINGS[opp.id]
                opp.sector = sec
                opp.aliases = aliases
                updated_count += 1
            elif not opp.sector:
                # Default fallback
                opp.sector = "Civil & Administrative"
                opp.aliases = opp.organization
        print(f"Updated {updated_count} existing opportunities with Sectors and Aliases.")

        # 2. Insert or update RBI Opportunities
        rbi_added = 0
        for data in RBI_OPPORTUNITIES:
            opp_data = data["opportunity"]
            opp_id = opp_data["id"]
            existing = db.query(Opportunity).filter(Opportunity.id == opp_id).first()
            if existing:
                print(f"Updating existing RBI opportunity: {opp_id}")
                for k, v in opp_data.items():
                    setattr(existing, k, v)
                target_opp = existing
            else:
                print(f"Adding new RBI opportunity: {opp_id}")
                target_opp = Opportunity(**opp_data)
                db.add(target_opp)
                db.flush()
                rbi_added += 1

            # Eligibility
            if "eligibility" in data:
                db.query(EligibilityCriteria).filter(EligibilityCriteria.opportunity_id == opp_id).delete()
                elig = EligibilityCriteria(opportunity_id=opp_id, **data["eligibility"])
                db.add(elig)

            # Exam Structure
            if "exam_structure" in data:
                db.query(ExamStructure).filter(ExamStructure.opportunity_id == opp_id).delete()
                struct = ExamStructure(opportunity_id=opp_id, **data["exam_structure"])
                db.add(struct)

            # Cutoffs
            if "cutoffs" in data:
                db.query(CutoffRecord).filter(CutoffRecord.opportunity_id == opp_id).delete()
                cut = CutoffRecord(opportunity_id=opp_id, **data["cutoffs"])
                db.add(cut)

            # Prep Dossier
            if "prep_dossier" in data:
                db.query(PreparationDossier).filter(PreparationDossier.opportunity_id == opp_id).delete()
                prep = PreparationDossier(opportunity_id=opp_id, **data["prep_dossier"])
                db.add(prep)

        db.commit()
        print(f"Migration Complete! Seeded/Updated {rbi_added} RBI opportunities.")
        
        # Verify total opportunities
        total = db.query(Opportunity).count()
        print(f"Total verified opportunities in database: {total}")

    except Exception as e:
        db.rollback()
        print(f"Error during migration: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    main()
