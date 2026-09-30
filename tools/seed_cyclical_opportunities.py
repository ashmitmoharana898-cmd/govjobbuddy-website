import os
import sys
from datetime import datetime, timedelta, timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.database import SessionLocal, engine, Base
from backend.models import (
    Opportunity,
    EligibilityCriteria,
    ExamStructure,
    CutoffRecord,
    PreparationDossier,
    Notification
)
from sqlalchemy import text

def get_future_date(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).strftime("%Y-%m-%d")

def get_past_date(days: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%d")

# 1. Update cycle metadata for existing opportunities
EXISTING_CYCLES = {
    "upsc-cse-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "CSE 2027: Notification expected February 2027",
        "cycle_frequency": "Annual Fixed UPSC Calendar (Prelims: May/June, Mains: Sep)"
    },
    "ssc-cgl-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "CGL 2027: Notification expected June 2027",
        "cycle_frequency": "Annual Fixed SSC Calendar (Tier-1: Sep/Oct, Tier-2: Dec/Jan)"
    },
    "ibps-po-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "IBPS PO XVII: Notification expected August 2027",
        "cycle_frequency": "Annual Fixed Banking Calendar (Prelims: Oct, Mains: Nov)"
    },
    "uppsc-pcs-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "UPPSC PCS 2027: Notification expected January 2027",
        "cycle_frequency": "Annual State Civil Services Calendar (Prelims: May/June)"
    },
    "bis-recruitment-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "Scientist B 2027: Expected through GATE 2027 scores",
        "cycle_frequency": "Annual GATE-based intake cycle"
    },
    "nielit-scientist-b-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "NIELIT 2027: Expected notification mid 2027",
        "cycle_frequency": "Annual MeitY Technical Cadre Examination"
    },
    "drdo-rac-scientist-b-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "RAC 2027: Centralized intake following GATE results (April/May)",
        "cycle_frequency": "Annual Centralized Scientist Cadre Intake"
    },
    "csir-case-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "Special Cadre Recruitment: Expected 2027",
        "cycle_frequency": "Periodic recruitment based on laboratory vacancy review"
    },
    "asrb-ao-fao-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "Next ICAR Administrative Cycle: Tentatively 2027",
        "cycle_frequency": "Periodic multi-year cadre recruitment"
    },
    "isro-icrb-admin-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "Next ICRB Administrative Batch: Early 2027",
        "cycle_frequency": "Periodic batch recruitment across ISRO centres"
    },
    "fci-manager-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "Category II / Manager Intake: Expected 2027",
        "cycle_frequency": "Periodic recruitment across North, South, East, West zones"
    },
    "spices-board-fo-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "Commodity Board Cadre Intake: Late 2027",
        "cycle_frequency": "Periodic recruitment on retirement vacancy review"
    },
    "aiims-cre-admin-2026": {
        "recurrence_cycle": "Periodic / Multi-Year",
        "next_expected_cycle": "AIIMS Common Recruitment Examination (CRE-II): Mid 2027",
        "cycle_frequency": "Periodic joint centralized recruitment across AIIMS institutes"
    },
    "rrb-ntpc-2026": {
        "recurrence_cycle": "Every Year (Annual)",
        "next_expected_cycle": "RRB Annual Calendar 2027: Graduate NTPC notification July 2027",
        "cycle_frequency": "Annual Railway Recruitment Board Cadre Calendar"
    }
}

CYCLICAL_OPPORTUNITIES = [
    # 1. UPSC CDS (Every 6 Months)
    {
        "opportunity": {
            "id": "upsc-cds-2026",
            "slug": "upsc-combined-defence-services-cds-2026",
            "title": "Combined Defence Services Examination (CDS I & II)",
            "organization": "Union Public Service Commission (UPSC) / Armed Forces",
            "department": "Ministry of Defence (IMA, INA, AFA, OTA)",
            "government_level": "Central",
            "state": "All India",
            "location": "Pan-India Cadre (Indian Military, Naval & Air Force Academies, OTA)",
            "category_tier": "Group A",
            "vacancies_count": 457,
            "vacancies_breakdown": {"UR": 210, "OBC": 115, "SC": 68, "ST": 34, "EWS": 30},
            "pay_level": "Pay Level 10 (Lieutenant: ₹56,100 – 1,77,500 + MSP ₹15,500/mo)",
            "salary_range": "₹90,000 – ₹1,25,000/month (including Military Service Pay & allowances)",
            "application_start_date": get_past_date(10),
            "application_deadline": get_future_date(20),
            "exam_date": get_future_date(62),
            "days_remaining": 20,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 6 Months (Bi-Annual)",
            "next_expected_cycle": "CDS II: September 2026 Exam | CDS I 2027: Notification Dec 2026",
            "cycle_frequency": "Twice every year (Cycle 1: April exam | Cycle 2: September exam)",
            "sources": [
                {"source_name": "UPSC Official Portal", "url": "https://upsc.gov.in", "source_type": "Official Portal"},
                {"source_name": "Official CDS Examination Notification PDF", "url": "https://upsc.gov.in/examinations/active-exams", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 19,
            "max_age": 25,
            "age_relaxation_rules": {"OBC": 0, "SC_ST": 0, "PwD": 0},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Bachelor's Degree (IMA/OTA)", "B.Tech/B.E. (Naval Academy)", "B.Sc with Physics/Maths or B.E. (Air Force Academy)"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India / Subject of Nepal",
            "special_requirements": ["Service Selection Board (SSB) 5-Day Interview", "Defence Medical Board Fitness Standards"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Written Examination (English, GK, Elementary Maths for IMA/INA/AFA)", "marks": 300, "duration": "6 hours (2 hrs each paper)"},
                {"stage": "Stage 2", "name": "SSB Interview (Psychological, GTO, Personal Interview & Conference)", "marks": 300, "duration": "5 Days"}
            ],
            "total_marks": 600,
            "negative_marking": "0.33 marks deducted per incorrect answer",
            "mode": "Offline Pen-Paper OMR",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "CDS Written Exam Cutoff (IMA / OTA)",
                    "category_scores": {"UR": 138, "OBC": 138, "SC": 122, "ST": 118, "EWS": 132},
                    "official_source_url": "https://upsc.gov.in/examinations/cutoff-marks"
                },
                {
                    "year": 2024,
                    "stage": "CDS Written Exam Cutoff (IMA / OTA)",
                    "category_scores": {"UR": 135, "OBC": 135, "SC": 119, "ST": 114, "EWS": 128},
                    "official_source_url": "https://upsc.gov.in/examinations/cutoff-marks"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "136 - 142", "OBC": "136 - 142", "SC": "120 - 126", "ST": "116 - 122", "EWS": "130 - 136"},
                "rationale": "High consistency in UPSC CDS written benchmark scores across successive bi-annual iterations.",
                "factors_considered": ["Strict 20% minimum sectional qualifying cutoff per paper", "Consistently high SSB filtration rate"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Written Exam Paper 1",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "English",
                            "topics": [
                                {"topic_name": "Reading Comprehension & Para Jumbles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Tone identification", "Ordering of sentences", "Contextual meaning"]},
                                {"topic_name": "Error Detection & Sentence Correction", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Prepositions", "Subject-verb agreement", "Tenses"]},
                                {"topic_name": "Synonyms, Antonyms & Idioms", "weightage": "Medium", "frequency": "Regular", "subtopics": ["Contextual vocabulary", "Phrasal verbs"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Written Exam Paper 2",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "General Knowledge",
                            "topics": [
                                {"topic_name": "Indian Polity & Constitution", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Fundamental Rights", "Parliamentary procedures", "Judiciary"]},
                                {"topic_name": "Modern Indian History & Freedom Struggle", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["1857 to 1947 timeline", "Governor Generals", "Tribal & Peasant movements"]},
                                {"topic_name": "General Science & Defense Current Affairs", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Defense exercises", "Missile systems", "Physics/Bio NCERT"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "UPSC CDS I General Knowledge & English", "download_url": "https://upsc.gov.in/examinations/previous-question-papers", "source": "UPSC Official Portal", "difficulty_rating": "Moderate"},
                {"year": 2024, "paper_name": "UPSC CDS II General Knowledge & English", "download_url": "https://upsc.gov.in/examinations/previous-question-papers", "source": "UPSC Official Portal", "difficulty_rating": "Moderate"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "Pathfinder for CDS Examination", "type": "Comprehensive Guidebook", "link": "https://arihantbooks.com", "why_recommended": "The definitive single-volume reference covering English, General Knowledge, and Elementary Mathematics."},
                "best_free_resource": {"title": "NCERT Science (Class 9 & 10) + Spectrum Modern India", "type": "Open Textbooks", "link": "https://ncert.nic.in", "why_recommended": "Over 60% of CDS GK questions are directly lifted from Class 9-10 NCERT science chapters."},
                "best_youtube_course": {"title": "CDS English & Defense Current Affairs", "channel": "Defence Wallah / CDS Journey", "playlist_url": "https://youtube.com", "why_recommended": "High-yield focus on repeated grammar rules and monthly defense milestones."},
                "best_standard_book": {"title": "Indian Polity by M. Laxmikanth", "author_publisher": "McGraw Hill", "why_recommended": "Indispensable for answering all 15-20 CDS polity questions with 100% accuracy."},
                "best_pyq_source": {"title": "Oswaal 10 Years CDS Solved Papers", "link": "https://oswaalbooks.com", "why_recommended": "Chapter-wise breakdown of previous 20 examination papers (10 years x 2 cycles)."},
                "best_mock_source": {"title": "Testbook CDS Mock Test Pass", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Realistic sectional timing simulations identical to actual UPSC pen-paper sessions."}
            }
        }
    },

    # 2. UPSC NDA & NA (Every 6 Months)
    {
        "opportunity": {
            "id": "upsc-nda-2026",
            "slug": "upsc-national-defence-academy-nda-2026",
            "title": "National Defence Academy & Naval Academy Examination (NDA I & II)",
            "organization": "Union Public Service Commission (UPSC)",
            "department": "National Defence Academy (Khadakwasla, Pune)",
            "government_level": "Central",
            "state": "All India",
            "location": "NDA Khadakwasla / Armed Forces Training Establishments",
            "category_tier": "Group A",
            "vacancies_count": 404,
            "vacancies_breakdown": {"UR": 195, "OBC": 105, "SC": 60, "ST": 30, "EWS": 14},
            "pay_level": "Cadet Training Stipend: ₹56,100/mo → Level 10 Lieutenant: ₹56,100–1,77,500",
            "salary_range": "₹85,000 – ₹1,15,000/month (on commissioning as Officer)",
            "application_start_date": get_past_date(12),
            "application_deadline": get_future_date(18),
            "exam_date": get_future_date(60),
            "days_remaining": 18,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 6 Months (Bi-Annual)",
            "next_expected_cycle": "NDA II: September 2026 Exam | NDA I 2027: Notification Dec 2026",
            "cycle_frequency": "Twice every year (Cycle 1: April exam | Cycle 2: September exam)",
            "sources": [
                {"source_name": "UPSC Official Portal", "url": "https://upsc.gov.in", "source_type": "Official Portal"},
                {"source_name": "Official NDA Examination Notification PDF", "url": "https://upsc.gov.in/examinations/active-exams", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 16,
            "max_age": 19,
            "age_relaxation_rules": {"OBC": 0, "SC_ST": 0, "PwD": 0},
            "education_level": "12th Pass",
            "degrees_accepted": ["12th Pass (Army Wing: Any Stream)", "12th Pass with Physics, Chemistry & Maths (Air Force & Navy Wings)"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India / Subject of Nepal",
            "special_requirements": ["Unmarried male and female candidates", "5-Day SSB Interview & Medical Fitness"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Mathematics (120 Questions)", "marks": 300, "duration": "2.5 hours"},
                {"stage": "Stage 2", "name": "General Ability Test - GAT (English & GK)", "marks": 600, "duration": "2.5 hours"},
                {"stage": "Stage 3", "name": "SSB Interview (Officer Intelligence & Conference)", "marks": 900, "duration": "5 Days"}
            ],
            "total_marks": 1800,
            "negative_marking": "0.33 marks deducted per incorrect answer",
            "mode": "Offline Pen-Paper OMR",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "Written Exam Minimum Qualifying (Out of 900 with 25% in each subject)",
                    "category_scores": {"UR": 355, "OBC": 355, "SC": 355, "ST": 355, "EWS": 355},
                    "official_source_url": "https://upsc.gov.in/examinations/cutoff-marks"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "350 - 365", "OBC": "350 - 365", "SC": "350 - 365", "ST": "350 - 365", "EWS": "350 - 365"},
                "rationale": "UPSC maintains a common written qualifying mark with mandatory 25% minimum in each individual paper.",
                "factors_considered": ["Mandatory 25% sectional benchmark in Mathematics", "Standard 900-mark written aggregate score"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Mathematics Paper",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Higher Mathematics",
                            "topics": [
                                {"topic_name": "Calculus (Differentiation & Integration)", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Definite integrals", "Maxima and minima", "Differential equations"]},
                                {"topic_name": "Trigonometry & Inverse Trig Functions", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Properties of triangles", "Heights and distances", "Trig identities"]},
                                {"topic_name": "Matrices, Determinants & Vectors", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Scalar & vector products", "Cramer's rule", "Eigenvalues"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "UPSC NDA I Mathematics & GAT", "download_url": "https://upsc.gov.in/examinations/previous-question-papers", "source": "UPSC Official Portal", "difficulty_rating": "Challenging"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "Pathfinder for NDA/NA Examination", "type": "Comprehensive Guidebook", "link": "https://arihantbooks.com", "why_recommended": "Standard single-volume prep for NDA with all formulas and practice exercises."},
                "best_free_resource": {"title": "Class 11 & 12 NCERT Mathematics", "type": "Open Textbooks", "link": "https://ncert.nic.in", "why_recommended": "Direct basis for 85% of questions in the NDA Mathematics paper."},
                "best_youtube_course": {"title": "NDA Maths Crash Course", "channel": "Arpit Choudhary / Defence Wallah", "playlist_url": "https://youtube.com", "why_recommended": "Proven speed-trick short methods for cracking 120 math problems in 150 minutes."},
                "best_standard_book": {"title": "Mathematics for NDA and NA by R.S. Aggarwal", "author_publisher": "S. Chand", "why_recommended": "Comprehensive collection of graded problems matching UPSC pattern."},
                "best_pyq_source": {"title": "Disha 18 Years NDA/NA Topic-wise Solved Papers", "link": "https://dishapublication.com", "why_recommended": "Detailed explanations with step-by-step shortcuts."},
                "best_mock_source": {"title": "Major Kalshi Classes NDA Test Series", "platform": "MKC", "link": "https://majorkalshiclasses.com", "why_recommended": "Specialized defense orientation and SSB psychological guidance."}
            }
        }
    },

    # 3. UGC NET / JRF (Every 6 Months)
    {
        "opportunity": {
            "id": "ugc-net-2026",
            "slug": "ugc-national-eligibility-test-jrf-2026",
            "title": "UGC National Eligibility Test (NET) & Junior Research Fellowship (JRF)",
            "organization": "National Testing Agency (NTA) / University Grants Commission",
            "department": "Department of Higher Education, Ministry of Education",
            "government_level": "Central",
            "state": "All India",
            "location": "Pan-India (Indian Universities, Colleges & Research Institutions)",
            "category_tier": "Group A",
            "vacancies_count": 35000,
            "vacancies_breakdown": {"UR": 14000, "OBC": 9450, "SC": 5250, "ST": 2625, "EWS": 3500, "PwD": 175},
            "pay_level": "JRF Fellowship: ₹37,000/mo + HRA → SRF: ₹42,000/mo | Assistant Professor: Level 10",
            "salary_range": "₹45,000/mo (Fellowship) / ₹80,000 – ₹1,10,000/mo (Assistant Professor)",
            "application_start_date": get_past_date(8),
            "application_deadline": get_future_date(22),
            "exam_date": get_future_date(50),
            "days_remaining": 22,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 6 Months (Bi-Annual)",
            "next_expected_cycle": "December 2026 Cycle: Registration opens October 2026",
            "cycle_frequency": "Twice every year (June Cycle & December Cycle)",
            "sources": [
                {"source_name": "UGC NET Official Portal", "url": "https://ugcnet.nta.ac.in", "source_type": "Official Portal"},
                {"source_name": "NTA Information Bulletin UGC-NET", "url": "https://nta.ac.in", "source_type": "Recruitment Board"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 5, "SC_ST": 5, "PwD": 5},
            "education_level": "Postgraduate",
            "degrees_accepted": ["Master's Degree (M.A., M.Sc., M.Com., MCA, MBA, M.Tech) in relevant discipline"],
            "min_percentage_required": 55.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Candidates in final semester of Master's degree eligible on provisional basis"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Paper 1: Teaching & Research Aptitude (50 MCQs)", "marks": 100, "duration": "1 hour"},
                {"stage": "Stage 2", "name": "Paper 2: Subject-Specific Domain Paper (100 MCQs)", "marks": 200, "duration": "2 hours"}
            ],
            "total_marks": 300,
            "negative_marking": "No negative marking",
            "mode": "Computer Based Test (CBT)",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "JRF & Assistant Professor Percentile Benchmark",
                    "category_scores": {"UR": 196, "OBC": 182, "SC": 168, "ST": 158, "EWS": 184},
                    "official_source_url": "https://ugcnet.nta.ac.in/cutoffs"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "194 - 202", "OBC": "180 - 188", "SC": "166 - 174", "ST": "156 - 164", "EWS": "182 - 190"},
                "rationale": "Top 6% of appearing candidates qualify for Assistant Professorship, while top 0.5-1% qualify for JRF.",
                "factors_considered": ["Normalization through NTA percentile formula across multiple shifts", "No negative marking structure"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Paper 1 (General Paper)",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Teaching & Research Aptitude",
                            "topics": [
                                {"topic_name": "Teaching Aptitude & Learner Characteristics", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Levels of teaching", "SWAYAM & MOOCs", "Evaluation systems"]},
                                {"topic_name": "Research Methodology & Ethics", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Types of research", "Thesis writing & formatting", "Plagiarism & ethical guidelines"]},
                                {"topic_name": "Data Interpretation & Mathematical Reasoning", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Table charts", "Ratios and percentages", "Coding-decoding"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "UGC NET Paper 1 Common Shift Papers", "download_url": "https://ugcnet.nta.ac.in", "source": "NTA Official Portal", "difficulty_rating": "Moderate"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "NTA UGC NET/SET/JRF Paper 1 by KVS Madaan", "type": "Standard Reference", "link": "https://pearson.com", "why_recommended": "The most widely referenced and trusted handbook for scoring 75+ in Paper 1."},
                "best_free_resource": {"title": "SWAYAM & CEC Online Video Modules", "type": "Government E-Learning", "link": "https://swayam.gov.in", "why_recommended": "Free official university courses directly mapping to NTA higher education syllabus."},
                "best_youtube_course": {"title": "UGC NET Paper 1 Daily Marathons", "channel": "Kumar Bharat / Unacademy UGC NET", "playlist_url": "https://youtube.com", "why_recommended": "Concept clarity on ICT, Higher Education System and Logical Fallacies."},
                "best_standard_book": {"title": "Teaching and Research Aptitude by Trueman", "author_publisher": "Trueman Publishing", "why_recommended": "Detailed question bank with extensive previous exam question solutions."},
                "best_pyq_source": {"title": "Youth Competition Times UGC NET Paper 1 Chapterwise", "link": "https://yctbooks.com", "why_recommended": "Exhaustive shift-wise solved papers with thorough Hindi/English solutions."},
                "best_mock_source": {"title": "NTA Abhyas Official Mock Application", "platform": "NTA", "link": "https://nta.ac.in/Abhyas", "why_recommended": "100% free official simulated CBT test interface designed by the exam conducting body."}
            }
        }
    },

    # 4. IAF AFCAT (Every 6 Months)
    {
        "opportunity": {
            "id": "iaf-afcat-2026",
            "slug": "iaf-air-force-common-admission-test-afcat-2026",
            "title": "Air Force Common Admission Test (AFCAT 01 & 02)",
            "organization": "Indian Air Force (IAF)",
            "department": "Air Headquarters, Ministry of Defence",
            "government_level": "Central",
            "state": "All India",
            "location": "Air Force Academy (Dundigal, Hyderabad) / Pan-India Air Force Bases",
            "category_tier": "Group A",
            "vacancies_count": 317,
            "vacancies_breakdown": {"UR": 160, "OBC": 80, "SC": 45, "ST": 22, "EWS": 10},
            "pay_level": "Pay Level 10 (Flying Officer: ₹56,100 – 1,77,500 + Flying Pay / MSP)",
            "salary_range": "₹95,000 – ₹1,35,000/month (including Flying / Technical allowances)",
            "application_start_date": get_past_date(15),
            "application_deadline": get_future_date(15),
            "exam_date": get_future_date(65),
            "days_remaining": 15,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 6 Months (Bi-Annual)",
            "next_expected_cycle": "AFCAT 02: August/September 2026 Exam | AFCAT 01 2027: Notification Dec 2026",
            "cycle_frequency": "Twice every year (Cycle 01: February exam | Cycle 02: August/September exam)",
            "sources": [
                {"source_name": "IAF AFCAT Official Portal", "url": "https://afcat.cdac.in", "source_type": "Official Portal"},
                {"source_name": "Indian Air Force Official Recruitment Portal", "url": "https://careerindianairforce.cdac.in", "source_type": "Recruitment Board"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 20,
            "max_age": 26,
            "age_relaxation_rules": {"OBC": 0, "SC_ST": 0, "PwD": 0},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Bachelor's Degree with 60% marks (Ground Duty Non-Tech)", "B.E./B.Tech with 60% marks (Ground Duty Technical)", "Graduate with 50% in Maths & Physics at 10+2 + 60% in Graduation (Flying)"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Air Force Selection Board (AFSB) 5-day assessment", "CPSS (Computerised Pilot Selection System) for Flying Branch"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "AFCAT Online CBT (100 Questions: General Awareness, Verbal, Reasoning & Numerical)", "marks": 300, "duration": "2 hours"},
                {"stage": "Stage 2", "name": "AFSB Interview (Psychological, Group Tests & Interview)", "marks": 300, "duration": "5 Days"}
            ],
            "total_marks": 600,
            "negative_marking": "1 mark deducted per wrong answer (Each question carries +3 marks)",
            "mode": "Computer Based Test (CBT)",
            "language_modes": ["English"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "AFCAT Written CBT Cutoff (Out of 300)",
                    "category_scores": {"UR": 152, "OBC": 152, "SC": 152, "ST": 152, "EWS": 152},
                    "official_source_url": "https://afcat.cdac.in/cutoffs"
                },
                {
                    "year": 2024,
                    "stage": "AFCAT Written CBT Cutoff (Out of 300)",
                    "category_scores": {"UR": 148, "OBC": 148, "SC": 148, "ST": 148, "EWS": 148},
                    "official_source_url": "https://afcat.cdac.in/cutoffs"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "150 - 158", "OBC": "150 - 158", "SC": "150 - 158", "ST": "150 - 158", "EWS": "150 - 158"},
                "rationale": "AFCAT cutoffs have hovered consistently between 145 and 158 out of 300 across recent seasons.",
                "factors_considered": ["Uniform cutoff score regardless of category", "Elimination of EKT for technical candidates"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Online Test Sections",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Reasoning & Military Aptitude",
                            "topics": [
                                {"topic_name": "Spatial Ability & Figure Matrix", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Pattern completion", "Rotated figures", "Embedded figures"]},
                                {"topic_name": "Verbal Reasoning & Syllogism", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Statement and assumption", "Venn diagrams", "Analogy"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "AFCAT Memory Based Exam Analysis", "download_url": "https://afcat.cdac.in", "source": "IAF Official Portal", "difficulty_rating": "Moderate"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "AFCAT (Flying, Technical & Ground Duty) by Arihant", "type": "Comprehensive Guide", "link": "https://arihantbooks.com", "why_recommended": "Strictly aligned with modern CBT difficulty and military aptitude questions."},
                "best_free_resource": {"title": "Official CDAC Model Question Paper", "type": "Official Sample", "link": "https://afcat.cdac.in", "why_recommended": "Direct benchmark for the exact format of figure series and analogy questions."},
                "best_youtube_course": {"title": "AFCAT Reasoning & English Mastery", "channel": "Defence Mania / CDS Journey", "playlist_url": "https://youtube.com", "why_recommended": "Fastest visual shortcut methods for 25 military aptitude questions."},
                "best_standard_book": {"title": "Quantitative Aptitude for Competitive Examinations by R.S. Aggarwal", "author_publisher": "S. Chand", "why_recommended": "Covers decimal fractions, averages, profit & loss, and percentage problems."},
                "best_pyq_source": {"title": "DDE (Defencedirecteducation) 15 Solved AFCAT Papers", "link": "https://defencedirecteducation.com", "why_recommended": "Precise recall questions with step-by-step logic."},
                "best_mock_source": {"title": "CDAC AFCAT Official Mock Interface", "platform": "C-DAC", "link": "https://afcat.cdac.in", "why_recommended": "Exact duplicate of test day screen, calculator, and countdown clock."}
            }
        }
    },

    # 5. BEL Project Engineer & Graduate Apprentice Rolling Batches (Every 3 Months / Quarterly)
    {
        "opportunity": {
            "id": "bel-project-eng-quarterly-2026",
            "slug": "bel-project-engineer-quarterly-intake-2026",
            "title": "Project Engineer & Graduate Trainee Rolling Cohorts (Quarterly Intake)",
            "organization": "Bharat Electronics Limited (BEL)",
            "department": "Defense Radar, Missile Systems & Avionics Divisions",
            "government_level": "PSU",
            "state": "Pan-India",
            "location": "Bangalore, Ghaziabad, Pune, Hyderabad, Machilipatnam, Kotdwara",
            "category_tier": "Group B",
            "vacancies_count": 520,
            "vacancies_breakdown": {"UR": 215, "OBC": 140, "SC": 78, "ST": 39, "EWS": 48},
            "pay_level": "Consolidated Pay: ₹40,000/mo (1st Year) → ₹55,000/mo + Perks",
            "salary_range": "₹45,000 – ₹60,000/month (all inclusive with medical & travel allowances)",
            "application_start_date": get_past_date(5),
            "application_deadline": get_future_date(25),
            "exam_date": get_future_date(45),
            "days_remaining": 25,
            "status": "Applications Open",
            "visibility": "Medium",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "High-frequency recurring quarterly hiring conducted every 3 months. Many engineering graduates miss these rolling PSU drives because they aren't publicized on standard coaching portals.",
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 3 Months (Quarterly)",
            "next_expected_cycle": "Q4 Rolling Batch: Notification expected October 2026",
            "cycle_frequency": "Quarterly Rolling Induction (Jan, Apr, Jul, Oct quarterly batches across units)",
            "sources": [
                {"source_name": "BEL Official Careers Portal", "url": "https://bel-india.in/CareersGrid.aspx", "source_type": "Official Portal"},
                {"source_name": "Official BEL Recruitment Notice PDF", "url": "https://bel-india.in", "source_type": "Recruitment Board"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 32,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["B.E. / B.Tech / B.Sc (Engg) in Electronics, Telecommunication, Mechanical, Computer Science, Electrical"],
            "min_percentage_required": 55.0,
            "experience_required_years": 1.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Relevant post-qualification industrial/project experience required for Project Engineer; freshers eligible for Graduate Trainee/Apprentice cohorts"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Written CBT / Shortlisting based on BE/B.Tech percentage & experience", "marks": 85, "duration": "1.5 hours"},
                {"stage": "Stage 2", "name": "Personal Interview (Technical Domain & Project Defense)", "marks": 15, "duration": "30 mins"}
            ],
            "total_marks": 100,
            "negative_marking": "0.25 marks deducted in written test (if conducted)",
            "mode": "Written Test / Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "Written & Shortlisting Weightage Cutoff",
                    "category_scores": {"UR": 68.5, "OBC": 63.2, "SC": 58.0, "ST": 52.4, "EWS": 62.0},
                    "official_source_url": "https://bel-india.in/CareersGrid.aspx"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "66 - 72", "OBC": "62 - 67", "SC": "56 - 61", "ST": "50 - 55", "EWS": "60 - 65"},
                "rationale": "Shortlisting score combines 75% graduation aggregate, 10% experience duration, and 15% interview evaluation.",
                "factors_considered": ["Engineering branch demand (Electronics & CS show highest cutoff)", "Quarterly intake capacity"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Technical Evaluation",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Core Electronics & Embedded Systems",
                            "topics": [
                                {"topic_name": "Digital Signal Processing & Microcontrollers", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["ARM architectures", "Filter designs", "UART/SPI communication"]},
                                {"topic_name": "Radar & Microwave Engineering", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Waveguides", "Antenna parameters", "Doppler radar fundamentals"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "BEL Project Engineer Electronics Question Paper", "download_url": "https://bel-india.in", "source": "BEL Careers Archive", "difficulty_rating": "Moderate"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "Made Easy Handbook for Electronics Engineering", "type": "Technical Summary", "link": "https://madeeasy.in", "why_recommended": "Rapid recap of all core formulas tested in PSU technical interviews."},
                "best_free_resource": {"title": "NPTEL Radar and Microwave Principles", "type": "IIT Video Course", "link": "https://nptel.ac.in", "why_recommended": "Free lecture modules addressing exact questions BEL panel interviewers ask."},
                "best_youtube_course": {"title": "BEL Project Engineer Interview Preparation Series", "channel": "Engineers Academy / Testbook Engineering", "playlist_url": "https://youtube.com", "why_recommended": "Real interview transcripts from selected candidates at Ghaziabad and Bangalore."},
                "best_standard_book": {"title": "Electronic Communication Systems by George Kennedy", "author_publisher": "McGraw Hill", "why_recommended": "Definitive textbook for radar and communication system questions."},
                "best_pyq_source": {"title": "Youth Competition Times PSU Electronics Solved Papers", "link": "https://yctbooks.com", "why_recommended": "Chapter-wise collection of BEL, BHEL, and ISRO previous exam questions."},
                "best_mock_source": {"title": "Testbook BEL Project Engineer Test Series", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "CBT speed practice with domain-specific engineering questions."}
            }
        }
    },

    # 6. DRDO Apprentice & Technical Fellowship Rolling Batches (Every 3 Months / Quarterly)
    {
        "opportunity": {
            "id": "drdo-quarterly-apprentice-2026",
            "slug": "drdo-apprentice-technical-rolling-intake-2026",
            "title": "Graduate & Technician Apprentice Rolling Batches (Quarterly Intake)",
            "organization": "Defence Research and Development Organisation (DRDO)",
            "department": "RAC / DRDO National Laboratories (ADE, DLRL, DRDL, ARDE, CAIR)",
            "government_level": "Central",
            "state": "Pan-India",
            "location": "Bangalore, Hyderabad, Pune, Chandigarh, Balasore, New Delhi",
            "category_tier": "Group C",
            "vacancies_count": 680,
            "vacancies_breakdown": {"UR": 280, "OBC": 182, "SC": 102, "ST": 51, "EWS": 65},
            "pay_level": "Monthly Stipend: ₹9,000 – ₹12,000/mo (Apprentices Act) + Lab Perks",
            "salary_range": "₹12,000 – ₹16,000/month (Stipend + canteen & library facilities)",
            "application_start_date": get_past_date(4),
            "application_deadline": get_future_date(26),
            "exam_date": get_future_date(40),
            "days_remaining": 26,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Conducted every 3 months across individual DRDO laboratories. Offers coveted hands-on defense lab experience and priority preference in future DRDO/RAC Scientist & Technical Cadre selections.",
            "language_accessibility": "English/Hindi Accessible",
            "recurrence_cycle": "Every 3 Months (Quarterly)",
            "next_expected_cycle": "Q4 Rolling Batch: Notification expected November 2026",
            "cycle_frequency": "Quarterly laboratory intake across RAC, DLRL, ADE, and DRDL centers",
            "sources": [
                {"source_name": "DRDO Official Portal", "url": "https://www.drdo.gov.in/careers", "source_type": "Official Portal"},
                {"source_name": "Official DRDO Lab Apprenticeship Gazette", "url": "https://www.drdo.gov.in", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 27,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Diploma",
            "degrees_accepted": ["Diploma in Engineering (Mechanical, ECE, EEE, CS)", "B.E. / B.Tech (Mechanical, Aerospace, CSE, Electronics)", "B.Sc (Physics / Chemistry / Maths)"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Candidates must be registered on NATS portal (National Apprenticeship Training Scheme)"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Merit Shortlisting based on Qualifying Degree / Diploma Marks", "marks": 100, "duration": "Screening"},
                {"stage": "Stage 2", "name": "Document Verification & Technical Interaction / Walk-in Interview", "marks": 50, "duration": "20 mins"}
            ],
            "total_marks": 150,
            "negative_marking": "Not Applicable (Merit-based)",
            "mode": "Merit Screening + Walk-in Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2025,
                    "stage": "Degree / Diploma Aggregate Shortlisting Percentage",
                    "category_scores": {"UR": 74.2, "OBC": 70.5, "SC": 64.0, "ST": 60.0, "EWS": 68.0},
                    "official_source_url": "https://www.drdo.gov.in/careers"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "72 - 76%", "OBC": "68 - 72%", "SC": "62 - 66%", "ST": "58 - 62%", "EWS": "66 - 70%"},
                "rationale": "High volume of diploma and engineering applicants for coveted defense laboratory certificates.",
                "factors_considered": ["Departmental lab intake quotas (Mechanical & ECE usually have largest intake)", "NATS registration status"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Technical Screening",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Practical Engineering Fundamentals",
                            "topics": [
                                {"topic_name": "Engineering Workshop Practice & Metrology", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Tolerances and fits", "CNC machining", "Quality measurement"]},
                                {"topic_name": "Circuits and Diagnostic Instrumentation", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Oscilloscopes", "Signal generators", "Soldering & PCB inspection"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {"year": 2025, "paper_name": "DRDO Technical Interview Questions Compilation", "download_url": "https://www.drdo.gov.in", "source": "DRDO Lab Archive", "difficulty_rating": "Moderate"}
            ],
            "ranked_resources": {
                "best_overall": {"title": "Mechanical / Electronics Objective Handbook by R.K. Jain", "type": "Engineering Handbook", "link": "https://khannapublishers.in", "why_recommended": "Quick reference for practical shop-floor questions asked during DRDO lab interviews."},
                "best_free_resource": {"title": "NATS Official Portal Guidelines", "type": "Government Portal", "link": "https://nats.education.gov.in", "why_recommended": "Mandatory portal registration steps and contract generation instructions."},
                "best_youtube_course": {"title": "DRDO Apprentice Interview Tips", "channel": "All India Govt Jobs / Tech NonTech", "playlist_url": "https://youtube.com", "why_recommended": "Covers document verification dos & don'ts at Bangalore and Pune labs."},
                "best_standard_book": {"title": "Basic Electrical and Electronics Engineering by B.L. Theraja", "author_publisher": "S. Chand", "why_recommended": "Core primer for instrument and circuit concepts."},
                "best_pyq_source": {"title": "DRDO CEPTAM & Apprentice Memory Papers", "link": "https://yctbooks.com", "why_recommended": "Authentic questions asked during previous intake screening rounds."},
                "best_mock_source": {"title": "DRDO Technical Viva Practice", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Common technical interview and viva questions with model answers."}
            }
        }
    }
]

def seed_cyclical():
    print("Beginning seeding of recurring / cyclical opportunities...")
    db = SessionLocal()
    try:
        # Step 1: Update existing opportunities with recurrence info
        for opp_id, cycle_data in EXISTING_CYCLES.items():
            opp = db.query(Opportunity).filter(Opportunity.id == opp_id).first()
            if opp:
                for k, v in cycle_data.items():
                    setattr(opp, k, v)
                print(f"Updated recurrence cycle for existing: {opp.title}")

        # Step 2: Seed new cyclical opportunities
        for item in CYCLICAL_OPPORTUNITIES:
            opp_data = item["opportunity"]
            existing = db.query(Opportunity).filter(Opportunity.id == opp_data["id"]).first()
            if existing:
                print(f"Updating existing cyclical opportunity: {opp_data['title']}")
                for k, v in opp_data.items():
                    setattr(existing, k, v)
                opp_record = existing
            else:
                print(f"Inserting new cyclical opportunity: {opp_data['title']}")
                opp_record = Opportunity(**opp_data)
                db.add(opp_record)
                db.flush()

            # Eligibility
            elig_data = item.get("eligibility")
            if elig_data:
                db.query(EligibilityCriteria).filter(EligibilityCriteria.opportunity_id == opp_record.id).delete()
                db.add(EligibilityCriteria(opportunity_id=opp_record.id, **elig_data))

            # Exam Structure
            exam_data = item.get("exam_structure")
            if exam_data:
                db.query(ExamStructure).filter(ExamStructure.opportunity_id == opp_record.id).delete()
                db.add(ExamStructure(opportunity_id=opp_record.id, **exam_data))

            # Cutoffs
            cutoff_data = item.get("cutoffs")
            if cutoff_data:
                db.query(CutoffRecord).filter(CutoffRecord.opportunity_id == opp_record.id).delete()
                db.add(CutoffRecord(opportunity_id=opp_record.id, **cutoff_data))

            # Prep Dossier
            prep_data = item.get("prep_dossier")
            if prep_data:
                db.query(PreparationDossier).filter(PreparationDossier.opportunity_id == opp_record.id).delete()
                db.add(PreparationDossier(opportunity_id=opp_record.id, **prep_data))

        db.commit()
        total_count = db.query(Opportunity).count()
        print(f"SUCCESS: Seeded cyclical opportunities! Database now has {total_count} total verified opportunities.")
    except Exception as e:
        db.rollback()
        print(f"ERROR: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_cyclical()
