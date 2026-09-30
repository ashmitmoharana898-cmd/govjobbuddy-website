import os
import sys
from datetime import datetime, timedelta, timezone

# Ensure project root is in sys.path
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

def get_future_date(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).strftime("%Y-%m-%d")

def get_past_date(days: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%d")

SEEDED_OPPORTUNITIES = [
    # 1. CSIR CASE (Hidden Gem)
    {
        "opportunity": {
            "id": "csir-case-2026",
            "slug": "csir-combined-administrative-services-2026",
            "title": "Combined Administrative Services Examination (CASE - SO & ASO)",
            "organization": "Council of Scientific & Industrial Research (CSIR)",
            "department": "Department of Scientific and Industrial Research, Ministry of Science & Technology",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "Pan-India (CSIR National Laboratories & Headquarters, New Delhi)",
            "category_tier": "Group B",
            "vacancies_count": 444,
            "vacancies_breakdown": {"UR": 182, "OBC": 118, "SC": 66, "ST": 33, "EWS": 45, "PwD": 18},
            "pay_level": "Pay Level 8 (SO: ₹47,600–1,51,100) / Pay Level 7 (ASO: ₹44,900–1,42,400)",
            "salary_range": "₹70,000 – ₹95,000/month (Gross approx)",
            "application_start_date": get_past_date(14),
            "application_deadline": get_future_date(16),
            "exam_date": get_future_date(75),
            "days_remaining": 16,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "High-status Group B Gazetted (SO) and Non-Gazetted (ASO) posts in premier national science laboratories with Level 8/7 pay. Rarely covered by mainstream coaching portals despite huge vacancies.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "CSIR Official Portal", "url": "https://www.csir.res.in", "source_type": "Official Portal"},
                {"source_name": "Official CASE Recruitment Notification PDF", "url": "https://www.csir.res.in/career-opportunities/recruitment", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 33,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Tech", "B.Sc", "B.Com", "B.A", "BCA", "BBA"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Computer Proficiency Test (CPT) qualifying stage for ASO"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Paper I & Paper II (Objective CBT)", "marks": 350, "duration": "2.5 hours each"},
                {"stage": "Stage 2", "name": "Paper III (Descriptive Written in English or Hindi)", "marks": 150, "duration": "2 hours"},
                {"stage": "Stage 3", "name": "Interview (for SO only) / CPT (for ASO only)", "marks": 100, "duration": "Qualifying"}
            ],
            "total_marks": 500,
            "negative_marking": "0.33 marks deducted per wrong answer",
            "mode": "CBT + Descriptive Paper",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2024,
                    "stage": "Stage 1 (Out of 350)",
                    "category_scores": {"UR": 258.5, "OBC": 249.0, "SC": 234.0, "ST": 220.5, "EWS": 245.0},
                    "official_source_url": "https://www.csir.res.in/sites/default/files/CASE_Cutoff_Official.pdf"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "252 – 260", "OBC": "244 – 250", "SC": "230 – 236", "ST": "218 – 224", "EWS": "240 – 246"},
                "rationale": "Based on slight increase in total vacancies from last cycle and moderate normalized difficulty across General Science & Constitution sections.",
                "factors_considered": ["444 total vacancies", "Moderate candidate turnout", "Objective 0.33 negative marking formula"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Stage 1: Paper I",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Awareness & Indian Constitution",
                            "topics": [
                                {"topic_name": "Constitutional Framework & Articles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Preamble", "Fundamental Rights (Art 12-35)", "DPSP", "Parliamentary System"]},
                                {"topic_name": "Indian National Movement", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["1857 Revolt", "Gandhian Era 1915-1947", "Socio-Religious Reforms"]},
                                {"topic_name": "Current Events & Science Policy", "weightage": "Medium", "frequency": "Regular", "subtopics": ["National Science Missions", "Awards & Honours", "Government Schemes"]}
                            ]
                        },
                        {
                            "subject_name": "English Language & Comprehension",
                            "topics": [
                                {"topic_name": "Grammar & Error Spotting", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Subject-Verb Agreement", "Tenses", "Prepositions", "Direct/Indirect Speech"]},
                                {"topic_name": "Reading Comprehension & Vocabulary", "weightage": "Medium", "frequency": "Regular", "subtopics": ["Synonyms/Antonyms", "Idioms & Phrases", "Cloze Test"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Stage 1: Paper II",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "General Intelligence & Reasoning",
                            "topics": [
                                {"topic_name": "Analytical & Logical Reasoning", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Syllogisms", "Blood Relations", "Coding-Decoding", "Seating Arrangement"]},
                                {"topic_name": "Quantitative Aptitude", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Arithmetic", "Percentages", "Ratio & Proportion", "Time & Work", "Data Interpretation"]}
                            ]
                        },
                        {
                            "subject_name": "Management Principles & Ethics",
                            "topics": [
                                {"topic_name": "Principles of Management", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["Planning", "Organizing", "Staffing", "Leadership Theories"]},
                                {"topic_name": "National Geography & Environment", "weightage": "Medium", "frequency": "Regular", "subtopics": ["Physical Features of India", "Ecology & Climate Agreements"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "CASE 2024 Stage-1 Paper I & II Official Master Question Paper",
                    "download_url": "https://www.csir.res.in/career/case-2024-question-paper",
                    "source": "CSIR Recruitment Cell",
                    "repeated_concepts": ["Article 32 & Writs", "1919 & 1935 Acts", "Compound Interest & Work Time", "Leadership Grid"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Lucent GK + M. Laxmikanth Indian Polity (Chapters 7-25)", "type": "Book Combination", "link": "https://ncert.nic.in", "why_recommended": "90% of Constitution questions are directly derived from Laxmikanth's core chapters."},
                "best_free_resource": {"title": "NCERT Class 11 Indian Constitution at Work & Class 9-10 Science", "type": "Official NCERT PDFs", "link": "https://ncert.nic.in/textbook.php", "why_recommended": "Official, free foundation for all General Awareness and Constitution modules."},
                "best_youtube_course": {"title": "StudyIQ CSIR CASE Crash Course Playlist", "channel": "StudyIQ Education", "playlist_url": "https://youtube.com", "why_recommended": "Dedicated coverage of Section Officer Management & Ethics syllabus."},
                "best_standard_book": {"title": "Indian Polity by M. Laxmikanth (7th Edition)", "author_publisher": "McGraw Hill", "why_recommended": "Gold standard for constitutional provisions, civil services, and autonomous body frameworks."},
                "best_pyq_source": {"title": "CSIR CASE Previous Shift Solutions Compilation", "link": "https://csir.res.in", "why_recommended": "Contains verified answer keys directly released by CSIR examination wing."},
                "best_mock_source": {"title": "Testbook CSIR CASE Test Series", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "High-fidelity CBT interface with accurate sectional timers and negative marking simulation."}
            }
        }
    },

    # 2. Bureau of Indian Standards (BIS) (Hidden Gem)
    {
        "opportunity": {
            "id": "bis-recruitment-2026",
            "slug": "bis-technical-assistant-management-executive-2026",
            "title": "Technical Assistant (Lab) & Management Executive Recruitment",
            "organization": "Bureau of Indian Standards (BIS)",
            "department": "Ministry of Consumer Affairs, Food & Public Distribution",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "New Delhi / Regional Central Laboratories (Mumbai, Kolkata, Chennai, Mohali, Bengaluru)",
            "category_tier": "Group B",
            "vacancies_count": 345,
            "vacancies_breakdown": {"UR": 140, "OBC": 92, "SC": 51, "ST": 25, "EWS": 37, "PwD": 14},
            "pay_level": "Pay Level 6 (₹35,400–1,12,400)",
            "salary_range": "₹55,000 – ₹68,000/month (Gross approx)",
            "application_start_date": get_past_date(8),
            "application_deadline": get_future_date(22),
            "exam_date": get_future_date(90),
            "days_remaining": 22,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Direct recruitment into India's National Standards Body under Ministry of Consumer Affairs. Standard CBT exam with quick joining timeline and no descriptive paper for Level 6 technical cadre.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "BIS Official Portal", "url": "https://www.bis.gov.in", "source_type": "Official Portal"},
                {"source_name": "BIS Career Opportunities Notification", "url": "https://www.bis.gov.in/index.php/career-opportunities/", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["B.Sc Chemistry", "B.Sc Microbiology", "B.Tech/BE Mechanical", "B.Tech/BE Civil", "B.Tech Electrical", "Diploma in Engineering"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Practical Trade Test / Skill Test (Qualifying nature)"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Online CBT (Technical + Aptitude)", "marks": 200, "duration": "120 minutes"},
                {"stage": "Stage 2", "name": "Technical Practical Skill Test", "marks": 100, "duration": "Qualifying"}
            ],
            "total_marks": 200,
            "negative_marking": "0.25 marks deducted per wrong response",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2024,
                    "stage": "CBT (Out of 200)",
                    "category_scores": {"UR": 138.5, "OBC": 131.0, "SC": 122.5, "ST": 114.0, "EWS": 128.0},
                    "official_source_url": "https://www.bis.gov.in/cutoffs"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "136 – 142", "OBC": "129 – 134", "SC": "120 – 125", "ST": "112 – 117", "EWS": "126 – 131"},
                "rationale": "High weightage on domain technical subject (50 questions), balancing General Aptitude scores.",
                "factors_considered": ["Domain-specific testing", "1:10 qualifying ratio for Trade Test"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "CBT Section A: General Aptitude",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Intelligence & Reasoning",
                            "topics": [
                                {"topic_name": "Non-Verbal & Verbal Puzzles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Series Completion", "Venn Diagrams", "Analogies"]}
                            ]
                        },
                        {
                            "subject_name": "English & Consumer Affairs Awareness",
                            "topics": [
                                {"topic_name": "Standardisation & Consumer Rights", "weightage": "Medium", "frequency": "Regular", "subtopics": ["ISI Mark", "Hallmarking", "Consumer Protection Act 2019"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "CBT Section B: Technical Discipline",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "Core Discipline Domain",
                            "topics": [
                                {"topic_name": "Testing Methodologies & Calibration", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Spectrophotometry", "Titrimetry", "Tensile Strength Testing"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "BIS Technical Assistant Chemistry & Mechanical Solved Paper",
                    "download_url": "https://bis.gov.in/pyq",
                    "source": "BIS Exam Repository",
                    "repeated_concepts": ["Spectroscopy limits", "Indian Standards Code of Practice", "Error analysis"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Made Easy / RS Khurmi Objective Technical Handbook", "type": "Book", "link": "https://bis.gov.in", "why_recommended": "Exact match for the 50 technical domain questions."},
                "best_free_resource": {"title": "BIS Official Standards Portal Publications", "type": "Official Site", "link": "https://standardsbis.bsbedge.com", "why_recommended": "Direct source for testing benchmarks and BIS mandates."},
                "best_youtube_course": {"title": "Engineers Academy BIS Preparation Series", "channel": "Engineers Academy", "playlist_url": "https://youtube.com", "why_recommended": "Covers previous shift patterns for Technical Assistant."},
                "best_standard_book": {"title": "R.S. Aggarwal Quantitative Aptitude & Reasoning", "author_publisher": "S. Chand", "why_recommended": "Covers all non-technical sections (75 marks)."},
                "best_pyq_source": {"title": "Youth Competition Times BIS Solved Papers", "link": "https://yctbooks.com", "why_recommended": "Contains authentic memory-based questions from recent exam sessions."},
                "best_mock_source": {"title": "Gradeup / BYJU'S Exam Prep BIS Mock Test Series", "platform": "BYJU'S", "link": "https://byjus.com", "why_recommended": "Precise sectional balance between Technical and General Aptitude."}
            }
        }
    },

    # 3. ASRB Administrative Officer (AO) & FAO (Hidden Gem)
    {
        "opportunity": {
            "id": "asrb-ao-fao-2026",
            "slug": "asrb-administrative-officer-finance-officer-2026",
            "title": "Administrative Officer (AO) & Finance and Accounts Officer (FAO)",
            "organization": "Agricultural Scientists Recruitment Board (ASRB)",
            "department": "Department of Agricultural Research and Education (DARE), Ministry of Agriculture",
            "government_level": "Central",
            "state": "All India",
            "location": "ICAR Institutes Nationwide (IARI Delhi, NDRI Karnal, IVRI Izatnagar, etc.)",
            "category_tier": "Group A",
            "vacancies_count": 138,
            "vacancies_breakdown": {"UR": 62, "OBC": 36, "SC": 20, "ST": 9, "EWS": 11, "PwD": 5},
            "pay_level": "Pay Level 10 (₹56,100–1,77,500)",
            "salary_range": "₹85,000 – ₹1,15,000/month (Gross approx)",
            "application_start_date": get_past_date(5),
            "application_deadline": get_future_date(25),
            "exam_date": get_future_date(110),
            "days_remaining": 25,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Legitimate Group A Central Civil Service equivalent post in prestigious Indian Council of Agricultural Research (ICAR) institutes. Open to any graduate with Level 10 starting pay, yet receives less than 5% of UPSC CSE's applicant volume.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "ASRB Official Portal", "url": "http://www.asrb.org.in", "source_type": "Official Portal"},
                {"source_name": "ICAR Official Website", "url": "https://icar.org.in", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Com", "B.Tech", "B.Sc", "B.A", "BBA"],
            "min_percentage_required": 55.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Specialization in Commerce/CA/ICWA/MBA Finance preferred for FAO, any degree for AO"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Tier 1", "name": "Preliminary Objective Examination", "marks": 200, "duration": "3 hours"},
                {"stage": "Tier 2", "name": "Mains Written Examination (4 Descriptive Papers)", "marks": 600, "duration": "3 hours per paper"},
                {"stage": "Tier 3", "name": "Structured Interview / Personality Test", "marks": 100, "duration": "30 minutes"}
            ],
            "total_marks": 700,
            "negative_marking": "0.33 marks deducted in Tier 1 Preliminary",
            "mode": "CBT (Tier 1) + Pen & Paper Descriptive (Tier 2)",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Tier 1 Prelims (Out of 200)",
                    "category_scores": {"UR": 115.0, "OBC": 109.5, "SC": 98.0, "ST": 89.0, "EWS": 107.0},
                    "official_source_url": "http://www.asrb.org.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "118 – 124", "OBC": "112 – 116", "SC": "100 – 105", "ST": "92 – 96", "EWS": "110 – 115"},
                "rationale": "High standard of General Studies and Language papers ensures qualifying score remains around 58-62%.",
                "factors_considered": ["1:20 candidate ratio called for Tier 2", "Descriptive paper gating"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Tier 1 Preliminary Exam",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Knowledge & Economy",
                            "topics": [
                                {"topic_name": "Indian Agriculture & Rural Economy", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Cropping Patterns", "MSP Policy", "ICAR Initiatives", "NABARD Schemes"]},
                                {"topic_name": "Indian Polity & Public Administration", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Good Governance", "RTI Act 2005", "Union Executive", "Budgetary Process"]}
                            ]
                        },
                        {
                            "subject_name": "Quantitative & Language Aptitude",
                            "topics": [
                                {"topic_name": "Arithmetic & Critical Reasoning", "weightage": "Medium", "frequency": "Regular", "subtopics": ["Data Sufficiency", "Percentages", "Statements & Assumptions"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "ASRB AO & FAO Tier 1 Prelims Official Paper",
                    "download_url": "http://www.asrb.org.in/examination",
                    "source": "ASRB Examination Controller",
                    "repeated_concepts": ["Agriculture credit targets", "Civil Service conduct rules", "Public finance principles"],
                    "difficulty_rating": "Challenging"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Agriculture at a Glance by R.K. Sharma + Laxmikanth Polity", "type": "Books", "link": "http://asrb.org.in", "why_recommended": "Directly tackles the agricultural policy and governance questions unique to ASRB."},
                "best_free_resource": {"title": "ICAR Annual Report & Press Information Bureau (PIB) Agriculture Releases", "type": "Government Portals", "link": "https://icar.org.in", "why_recommended": "Authoritative official statistics and policy guidelines."},
                "best_youtube_course": {"title": "Agri Coaching Chandigarh ASRB AO Preparation", "channel": "Agri Coaching", "playlist_url": "https://youtube.com", "why_recommended": "Specialized coaching for agricultural competitive exams."},
                "best_standard_book": {"title": "Indian Economy by Ramesh Singh", "author_publisher": "McGraw Hill", "why_recommended": "Comprehensive for national budget, fiscal policy, and farm economics."},
                "best_pyq_source": {"title": "ASRB Previous Papers Archive", "link": "http://asrb.org.in", "why_recommended": "Official question sheets with answer keys."},
                "best_mock_source": {"title": "Oliveboard ASRB Tier 1 Mock Series", "platform": "Oliveboard", "link": "https://oliveboard.in", "why_recommended": "Accurate negative marking and difficulty calibration."}
            }
        }
    },

    # 4. SSC CGL (Marquee Central)
    {
        "opportunity": {
            "id": "ssc-cgl-2026",
            "slug": "ssc-combined-graduate-level-2026",
            "title": "Combined Graduate Level Examination (SSC CGL 2026)",
            "organization": "Staff Selection Commission (SSC)",
            "department": "Department of Personnel and Training (DoPT), Govt of India",
            "government_level": "Central",
            "state": "All India",
            "location": "Pan-India Ministries, CBDT, CBIC, Enforcement Directorate, CAG",
            "category_tier": "Group B",
            "vacancies_count": 14582,
            "vacancies_breakdown": {"UR": 6120, "OBC": 3950, "SC": 2180, "ST": 1090, "EWS": 1242, "PwD": 580},
            "pay_level": "Pay Level 4 to Level 7 (₹25,500 – ₹1,42,400)",
            "salary_range": "₹42,000 – ₹85,000/month (Gross approx)",
            "application_start_date": get_past_date(20),
            "application_deadline": get_future_date(10),
            "exam_date": get_future_date(60),
            "days_remaining": 10,
            "status": "Deadline Approaching",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "SSC Official Portal", "url": "https://ssc.gov.in", "source_type": "Official Portal"},
                {"source_name": "SSC CGL 2026 Notification PDF", "url": "https://ssc.gov.in/notice-board", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Tech", "B.Com", "B.Sc", "B.A", "BCA", "BBA"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Data Entry Speed Test (DEST) typing required at 27 WPM"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Tier 1", "name": "Computer Based Examination (Screening)", "marks": 200, "duration": "60 minutes"},
                {"stage": "Tier 2", "name": "Paper I (Session 1: Math, Reasoning, English, GA, Computer + DEST)", "marks": 390, "duration": "2 hours 15 mins"}
            ],
            "total_marks": 390,
            "negative_marking": "0.50 in Tier 1; 1 mark deducted per wrong answer in Tier 2",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2024,
                    "stage": "Tier 1 (Out of 200)",
                    "category_scores": {"UR": 153.25, "OBC": 148.5, "SC": 136.0, "ST": 125.75, "EWS": 145.0},
                    "official_source_url": "https://ssc.gov.in/cutoff-archive"
                },
                {
                    "year": 2023,
                    "stage": "Tier 1 (Out of 200)",
                    "category_scores": {"UR": 150.04, "OBC": 145.93, "SC": 126.68, "ST": 118.16, "EWS": 143.44},
                    "official_source_url": "https://ssc.gov.in/cutoff-archive"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "146 – 152", "OBC": "141 – 146", "SC": "130 – 135", "ST": "120 – 125", "EWS": "139 – 144"},
                "rationale": "High vacancy count of 14,500+ lowers the qualifying threshold compared to lower vacancy cycles, despite steady candidate attendance.",
                "factors_considered": ["14,582 vacancies", "Revised Tier 1 formula", "Consistent math and reasoning difficulty"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Tier 1 & Tier 2: Mathematical Abilities",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Quantitative Aptitude",
                            "topics": [
                                {"topic_name": "Arithmetic Operations", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Percentages", "Profit & Loss", "Ratio & Proportion", "Mixture & Alligation", "Time & Distance"]},
                                {"topic_name": "Advanced Mathematics", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Geometry & Mensuration", "Trigonometry & Heights/Distances", "Algebra & Linear Equations", "Statistics & Probability"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Tier 1 & Tier 2: English Language",
                    "stage_order": 2,
                    "subjects": [
                        {
                            "subject_name": "English Language & Comprehension",
                            "topics": [
                                {"topic_name": "Vocabulary & Idioms", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["One Word Substitution", "Idioms & Phrases", "Spelling Errors"]},
                                {"topic_name": "Comprehension & Grammar", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Reading Comprehension", "Active/Passive Voice", "Direct/Indirect Speech", "Para Jumbles"]}
                            ]
                        }
                    ]
                },
                {
                    "stage_name": "Tier 2: Computer Knowledge Module",
                    "stage_order": 3,
                    "subjects": [
                        {
                            "subject_name": "Computer Basics (Qualifying)",
                            "topics": [
                                {"topic_name": "Computer Systems & Networking", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["CPU, RAM, ROM", "MS Office (Word, Excel, PPT)", "Cyber Security & Malware", "Internet & LAN/WAN Protocols"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "SSC CGL 2024 Tier 1 All 39 Shifts Solved Papers",
                    "download_url": "https://ssc.gov.in/answer-keys",
                    "source": "SSC Examination Portal",
                    "repeated_concepts": ["Article 51A Fundamental Duties", "Successive discount formulas", "Incenter & Circumcenter theorems", "Cloze test patterns"],
                    "difficulty_rating": "Moderate"
                },
                {
                    "year": 2023,
                    "paper_name": "SSC CGL 2023 Tier 2 Official Question Paper with Response Key",
                    "download_url": "https://ssc.gov.in/answer-keys",
                    "source": "SSC Examination Portal",
                    "repeated_concepts": ["Normal distribution & variance", "Conditional Probability", "MS Excel shortcut keys"],
                    "difficulty_rating": "Challenging"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Kiran SSC CGL Chapterwise Solved Papers (Math, English, Reasoning, GS)", "type": "Comprehensive Book Series", "link": "https://ssc.gov.in", "why_recommended": "Contains 10,000+ TCS-pattern questions classified by chapter."},
                "best_free_resource": {"title": "Gagan Pratap Sir YouTube Free Math Complete Playlist", "type": "YouTube Channel", "link": "https://youtube.com/@GaganPratapMaths", "why_recommended": "Complete coverage of arithmetic and advanced geometry with shortcut techniques."},
                "best_youtube_course": {"title": "Rani Ma'am English with Rani Ma'am (60 Rules of Grammar)", "channel": "English With Rani Ma'am", "playlist_url": "https://youtube.com", "why_recommended": "Direct coverage of 80% of error detection and sentence improvement rules."},
                "best_standard_book": {"title": "BlackBook of English Vocabulary by Nikhil Gupta", "author_publisher": "Gupta Prakashan", "why_recommended": "Most comprehensive and accurate frequency compilation of SSC exam vocabulary."},
                "best_pyq_source": {"title": "Pinnacle SSC CGL 6800+ TCS PYQ Book", "link": "https://pinnaclepublications.com", "why_recommended": "Organized specifically by modern TCS question patterns without obsolete formats."},
                "best_mock_source": {"title": "Testbook Pass Pro SSC CGL Live Tests", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Over 5 lakh active test-takers providing accurate All-India Percentile ranks."}
            }
        }
    },

    # 5. UPSC Civil Services Examination (Marquee Central Group A)
    {
        "opportunity": {
            "id": "upsc-cse-2026",
            "slug": "upsc-civil-services-examination-2026",
            "title": "Civil Services Examination (IAS, IPS, IFS, IRS)",
            "organization": "Union Public Service Commission (UPSC)",
            "department": "Ministry of Personnel, Public Grievances and Pensions",
            "government_level": "Central",
            "state": "All India",
            "location": "All India Cadre Allocation",
            "category_tier": "Group A",
            "vacancies_count": 1056,
            "vacancies_breakdown": {"UR": 440, "OBC": 285, "SC": 160, "ST": 80, "EWS": 91, "PwD": 40},
            "pay_level": "Pay Level 10 to Level 17 (Apex: ₹2,50,000)",
            "salary_range": "₹85,000 – ₹2,50,000/month",
            "application_start_date": get_past_date(30),
            "application_deadline": get_past_date(2),
            "exam_date": get_future_date(45),
            "days_remaining": -2,
            "status": "Exam Coming Soon",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "UPSC Official Portal", "url": "https://upsc.gov.in", "source_type": "Official Portal"},
                {"source_name": "UPSC Gazette Notification 2026", "url": "https://upsc.gov.in/examinations/active-exams", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 32,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "MBBS", "B.Tech", "B.Sc", "B.A", "B.Com", "LLB"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Attempts limit: 6 for General, 9 for OBC, Unlimited up to age limit for SC/ST"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Prelims", "name": "GS Paper 1 & GS Paper 2 (CSAT Qualifying 33%)", "marks": 400, "duration": "2 hours each"},
                {"stage": "Mains", "name": "9 Written Descriptive Papers (Essay, GS 1-4, Optional 1-2, Language)", "marks": 1750, "duration": "3 hours each"},
                {"stage": "Interview", "name": "Personality Test at Dholpur House", "marks": 275, "duration": "35-45 minutes"}
            ],
            "total_marks": 2025,
            "negative_marking": "0.33 marks deducted in Prelims",
            "mode": "OMR (Prelims) + Pen & Paper Descriptive (Mains)",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Prelims GS Paper 1 (Out of 200)",
                    "category_scores": {"UR": 75.41, "OBC": 74.75, "SC": 59.25, "ST": 47.82, "EWS": 68.02},
                    "official_source_url": "https://upsc.gov.in/examinations/cutoff-marks"
                },
                {
                    "year": 2022,
                    "stage": "Prelims GS Paper 1 (Out of 200)",
                    "category_scores": {"UR": 88.22, "OBC": 87.54, "SC": 74.08, "ST": 69.35, "EWS": 82.83},
                    "official_source_url": "https://upsc.gov.in/examinations/cutoff-marks"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "82 – 88", "OBC": "80 – 85", "SC": "68 – 74", "ST": "60 – 66", "EWS": "76 – 82"},
                "rationale": "UPSC Prelims cutoffs have stabilized between 40-44% due to tough CSAT qualifying hurdles and analytical statement questions in Paper 1.",
                "factors_considered": ["1056 vacancies", "CSAT passage ambiguity", "Elimination technique restrictions"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Prelims: General Studies Paper 1",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Indian Polity & Governance",
                            "topics": [
                                {"topic_name": "Constitutional Organs & Judiciary", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Supreme Court Judgments", "Judicial Review", "Governor powers", "Emergency Provisions"]}
                            ]
                        },
                        {
                            "subject_name": "Environment, Ecology & Biodiversity",
                            "topics": [
                                {"topic_name": "Protected Areas & Wildlife Protection Act", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["National Parks", "Ramsar Sites", "IUCN Red List Categories", "COP Climate Summits"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "UPSC CSE Prelims GS 1 & CSAT Official Question Booklet",
                    "download_url": "https://upsc.gov.in/previous-question-papers",
                    "source": "UPSC Official Archive",
                    "repeated_concepts": ["Biodiversity Hotspots", "Money Bill vs Financial Bill", "Inflation targeting and RBI open market operations"],
                    "difficulty_rating": "High Difficulty"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "NCERT 6-12 Foundation + Standard Ref Books (Laxmikanth, Spectrum, Shankar IAS)", "type": "Curated Curriculum", "link": "https://ncert.nic.in", "why_recommended": "Forms the bedrock of 70% of Prelims and Mains analytical questions."},
                "best_free_resource": {"title": "PRS Legislative Research & Rajya Sabha Sansad TV Debates", "type": "Official Parliamentary Portals", "link": "https://prsindia.org", "why_recommended": "Authoritative analysis of bills, acts, and economic committee reports."},
                "best_youtube_course": {"title": "Sleepy Classes UPSC GS Free Modules", "channel": "Sleepy Classes", "playlist_url": "https://youtube.com", "why_recommended": "Detailed conceptual lectures in English and Hindi for Prelims."},
                "best_standard_book": {"title": "A Brief History of Modern India by Rajiv Ahir (Spectrum)", "author_publisher": "Spectrum Books", "why_recommended": "Chronological clarity on freedom struggle and British constitutional acts."},
                "best_pyq_source": {"title": "Drishti IAS 25 Years UPSC Prelims Solved Papers", "link": "https://drishtiias.com", "why_recommended": "Exhaustive explanations with updated current affairs cross-references."},
                "best_mock_source": {"title": "Vision IAS All India Open Mock Test Series", "platform": "Vision IAS", "link": "https://visionias.in", "why_recommended": "Highest correlation with UPSC question standards and national benchmarking."}
            }
        }
    },

    # 6. DRDO CEPTAM & RAC Scientist 'B' (Hidden Gem)
    {
        "opportunity": {
            "id": "drdo-rac-scientist-b-2026",
            "slug": "drdo-recruitment-assessment-centre-scientist-b-2026",
            "title": "Scientist 'B' Recruitment (Defence Research & Development)",
            "organization": "Defence Research & Development Organisation (DRDO)",
            "department": "Recruitment & Assessment Centre (RAC), Ministry of Defence",
            "government_level": "Central",
            "state": "All India",
            "location": "DRDO Laboratories Nationwide (Bengaluru, Hyderabad, Pune, Delhi, Chandipur)",
            "category_tier": "Group A",
            "vacancies_count": 284,
            "vacancies_breakdown": {"UR": 125, "OBC": 77, "SC": 42, "ST": 21, "EWS": 19, "PwD": 11},
            "pay_level": "Pay Level 10 (₹56,100–1,77,500)",
            "salary_range": "₹92,000 – ₹1,20,000/month (Plus Defence R&D allowances)",
            "application_start_date": get_past_date(12),
            "application_deadline": get_future_date(18),
            "exam_date": get_future_date(95),
            "days_remaining": 18,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Elite Gazetted Group A Defence R&D career with fast track promotion to Scientist C/D/E. Conducted directly via RAC portal, often missed by candidates relying only on commercial job sites.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "DRDO RAC Portal", "url": "https://rac.gov.in", "source_type": "Official Portal"},
                {"source_name": "DRDO Official Website", "url": "https://drdo.gov.in", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 28,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["B.Tech Electronics & Comm", "B.Tech Computer Science", "B.Tech Mechanical", "B.Tech Electrical", "M.Sc Physics", "M.Sc Chemistry"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Valid GATE score or Descriptive Examination conducted by RAC"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Screening based on GATE score / Descriptive Written Examination", "marks": 80, "duration": "GATE Score"},
                {"stage": "Stage 2", "name": "Personal Interview at RAC New Delhi", "marks": 20, "duration": "45 minutes"}
            ],
            "total_marks": 100,
            "negative_marking": "None for interview",
            "mode": "GATE Score / Written Exam + Personal Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2024,
                    "stage": "GATE Score Cutoff for Shortlisting (Computer Science)",
                    "category_scores": {"UR": 680.0, "OBC": 625.0, "SC": 480.0, "ST": 410.0, "EWS": 615.0},
                    "official_source_url": "https://rac.gov.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "670 – 690", "OBC": "615 – 635", "SC": "475 – 495", "ST": "405 – 425", "EWS": "610 – 625"},
                "rationale": "GATE score normalization fluctuates slightly based on recent GATE exam difficulty.",
                "factors_considered": ["1:5 shortlisting ratio for RAC interview panel"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "RAC Interview & Technical Assessment",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Core Technical Specialization & Defence Applications",
                            "topics": [
                                {"topic_name": "Digital Signal Processing & Radar Systems", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["FFT Algorithms", "Phased Array Radars", "RF Circuit Design"]},
                                {"topic_name": "Embedded Systems & Real-Time OS", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Microcontrollers", "RTOS Scheduling", "Avionics Bus Protocols (MIL-STD-1553)"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "DRDO RAC Descriptive Examination Previous Solved Paper",
                    "download_url": "https://rac.gov.in/previous-papers",
                    "source": "RAC DRDO",
                    "repeated_concepts": ["State Space Analysis", "Packet Switching vs Circuit Switching in Defence networks"],
                    "difficulty_rating": "High Difficulty"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "GATE Technical Core Material (Made Easy / ACE Academy)", "type": "Book Series", "link": "https://rac.gov.in", "why_recommended": "Directly covers 100% of theoretical and technical interview probes."},
                "best_free_resource": {"title": "NPTEL Advanced Video Courses in Electronics & Computing", "type": "Free Video Portal", "link": "https://nptel.ac.in", "why_recommended": "Taught by IIT professors who often sit on DRDO interview boards."},
                "best_youtube_course": {"title": "Made Easy DRDO Interview Guidance Series", "channel": "Made Easy", "playlist_url": "https://youtube.com", "why_recommended": "Tips on how to defend B.Tech/M.Tech final year thesis before DRDO scientists."},
                "best_standard_book": {"title": "Signals and Systems by Alan V. Oppenheim", "author_publisher": "Pearson", "why_recommended": "Fundamental reference for all DRDO electronics and communication panels."},
                "best_pyq_source": {"title": "RAC Previous Question Papers Repository", "link": "https://rac.gov.in", "why_recommended": "Official question bank for written test cycles."},
                "best_mock_source": {"title": "ACE Academy Technical Mock Interviews", "platform": "ACE Academy", "link": "https://aceenggacademy.com", "why_recommended": "Simulation of defense panel cross-questioning."}
            }
        }
    },

    # 7. ISRO ICRB Administrative Cadre (Hidden Gem)
    {
        "opportunity": {
            "id": "isro-icrb-admin-2026",
            "slug": "isro-administrative-officer-accounts-officer-2026",
            "title": "Administrative Officer, Accounts Officer & Purchase Officer Recruitment",
            "organization": "Indian Space Research Organisation (ISRO)",
            "department": "ISRO Centralised Recruitment Board (ICRB), Department of Space",
            "government_level": "Central",
            "state": "All India",
            "location": "ISRO Centres (ISAC Bengaluru, VSSC Thiruvananthapuram, SDSC Sriharikota, SAC Ahmedabad)",
            "category_tier": "Group A",
            "vacancies_count": 106,
            "vacancies_breakdown": {"UR": 48, "OBC": 28, "SC": 16, "ST": 8, "EWS": 6, "PwD": 4},
            "pay_level": "Pay Level 10 (₹56,100–1,77,500)",
            "salary_range": "₹88,000 – ₹1,15,000/month",
            "application_start_date": get_past_date(10),
            "application_deadline": get_future_date(20),
            "exam_date": get_future_date(100),
            "days_remaining": 20,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Civilian administrative leadership roles inside India's premier space agency with Level 10 gazetted pay. Often assumed to be engineering-only, leading to much lower application volumes from general/commerce graduates.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "ISRO Official Portal", "url": "https://www.isro.gov.in", "source_type": "Official Portal"},
                {"source_name": "ISRO Careers / ICRB Circular", "url": "https://www.isro.gov.in/Careers.html", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 35,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "MBA", "B.Com", "B.Tech", "B.A", "B.Sc"],
            "min_percentage_required": 60.0,
            "experience_required_years": 1.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Supervisory experience in administration/finance/stores"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Written Test (Objective Multiple Choice)", "marks": 200, "duration": "120 minutes"},
                {"stage": "Stage 2", "name": "Interview", "marks": 100, "duration": "30 minutes"}
            ],
            "total_marks": 200,
            "negative_marking": "0.25 marks deducted per wrong answer",
            "mode": "Written Test + Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Written Exam (Out of 200)",
                    "category_scores": {"UR": 132.0, "OBC": 124.5, "SC": 115.0, "ST": 102.0, "EWS": 121.0},
                    "official_source_url": "https://www.isro.gov.in/cutoffs"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "130 – 136", "OBC": "122 – 128", "SC": "112 – 118", "ST": "100 – 106", "EWS": "120 – 125"},
                "rationale": "Strict 60% graduation criteria filters candidate pool, stabilizing cutoff score around 65%.",
                "factors_considered": ["1:4 ratio for interview call", "Objective paper pattern"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Written Examination",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Administration & General Financial Rules (GFR)",
                            "topics": [
                                {"topic_name": "GFR 2017 & GeM Procurement", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Tendering Procedures", "E-Procurement via GeM", "Contract Management"]},
                                {"topic_name": "Central Civil Services (CCS) Rules", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["CCS Conduct Rules 1964", "CCS Leave Rules", "Disciplinary Proceedings (CCA Rules)"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "ISRO ICRB Officer (Admin/Accounts/Purchase) Official Question Booklet",
                    "download_url": "https://www.isro.gov.in/PastQuestionPapers.html",
                    "source": "ISRO ICRB Portal",
                    "repeated_concepts": ["GFR Rule 149 GeM purchases", "Earnest Money Deposit (EMD) exemptions", "CCS Conduct Rule 3"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Swamy's Handbook for Central Government Staff", "type": "Reference Guide", "link": "https://swamypublishers.com", "why_recommended": "The definitive Bible for all CCS Rules, Leave, and Pension regulations tested by ISRO."},
                "best_free_resource": {"title": "Department of Expenditure GFR 2017 Official PDF", "type": "Government Document", "link": "https://doe.gov.in/order-type/general-financial-rules", "why_recommended": "Complete, authentic government rules for procurement and contracts."},
                "best_youtube_course": {"title": "Government Exam Knowledge CCS Rules Series", "channel": "Govt Rules Hub", "playlist_url": "https://youtube.com", "why_recommended": "Concise breakdowns of CCS Conduct and Leave Rules."},
                "best_standard_book": {"title": "Swamy's Compilation on GFR & Procurement", "author_publisher": "Swamy Publishers", "why_recommended": "Standard compilation used in all central administrative exams."},
                "best_pyq_source": {"title": "ISRO ICRB Past Question Papers Portal", "link": "https://www.isro.gov.in/PastQuestionPapers.html", "why_recommended": "Free official repository maintained by Department of Space."},
                "best_mock_source": {"title": "CareerPower ISRO Administrative Mock Series", "platform": "Adda247", "link": "https://adda247.com", "why_recommended": "Exact timing and negative marking alignment."}
            }
        }
    },

    # 8. Food Corporation of India (FCI) (Hidden Gem / PSU)
    {
        "opportunity": {
            "id": "fci-manager-2026",
            "slug": "fci-management-trainee-manager-2026",
            "title": "Category II (Manager - General, Depot, Movement, Accounts) Recruitment",
            "organization": "Food Corporation of India (FCI)",
            "department": "Ministry of Consumer Affairs, Food & Public Distribution",
            "government_level": "PSU",
            "state": "All India",
            "location": "North, South, East, West, North-East Zones",
            "category_tier": "Group B",
            "vacancies_count": 870,
            "vacancies_breakdown": {"UR": 380, "OBC": 220, "SC": 130, "ST": 65, "EWS": 75, "PwD": 35},
            "pay_level": "Pay Scale ₹40,000–1,40,000 (Manager)",
            "salary_range": "₹65,000 – ₹82,000/month (Plus food subsidy allowances)",
            "application_start_date": get_past_date(15),
            "application_deadline": get_future_date(12),
            "exam_date": get_future_date(80),
            "days_remaining": 12,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "High-responsibility managerial role in national food security logistics with PSU perks. Fast promotions and zonal posting stability.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "FCI Official Portal", "url": "https://fci.gov.in", "source_type": "Official Portal"},
                {"source_name": "FCI Recruitment Portal", "url": "https://recruitmentfci.in", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 28,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Com", "B.Sc Agriculture", "B.Tech", "B.A", "MBA"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["SC/ST relaxation down to 55% in graduation"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Phase 1", "name": "Online Test (Common for all posts)", "marks": 100, "duration": "60 minutes"},
                {"stage": "Phase 2", "name": "Paper I & Paper II (Specialized)", "marks": 120, "duration": "90 minutes"},
                {"stage": "Phase 3", "name": "Interview & Document Verification", "marks": 100, "duration": "Qualifying"}
            ],
            "total_marks": 120,
            "negative_marking": "0.25 marks deducted per wrong question",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Phase 1 (Out of 100)",
                    "category_scores": {"UR": 72.5, "OBC": 68.0, "SC": 61.25, "ST": 55.0, "EWS": 67.5},
                    "official_source_url": "https://recruitmentfci.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "71 – 75", "OBC": "66 – 70", "SC": "60 – 64", "ST": "53 – 58", "EWS": "65 – 69"},
                "rationale": "Phase 1 is purely qualifying, keeping the cutoff steady around 70%.",
                "factors_considered": ["1:15 ratio called for Phase 2", "Banking/SSC hybrid pattern"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Phase 1 & Phase 2 Paper I",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Reasoning & Numerical Aptitude",
                            "topics": [
                                {"topic_name": "Data Interpretation & Seating Puzzles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Tabular DI", "Circular Seating", "Input-Output"]},
                                {"topic_name": "General Studies (History, Geography, Economy)", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Modern History", "Agriculture & Grain Production", "Indian Economy Basics"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "FCI Manager Phase 1 Official Question Paper",
                    "download_url": "https://recruitmentfci.in/pyq",
                    "source": "FCI Examination Wing",
                    "repeated_concepts": ["Syllogisms (Only a few cases)", "Quadratic equations", "Buffer stock norms"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Adda247 Complete FCI Manager Study Kit", "type": "Book & Online Test Package", "link": "https://adda247.com", "why_recommended": "Specially calibrated for the 15-minute sectional timer of FCI Phase 1."},
                "best_free_resource": {"title": "Ministry of Consumer Affairs Annual Food Grain Reports", "type": "Official Reports", "link": "https://dfpd.gov.in", "why_recommended": "Exact source for PDS, NFSA 2013, and procurement questions."},
                "best_youtube_course": {"title": "Banking Wallah FCI Crash Course", "channel": "Banking Wallah", "playlist_url": "https://youtube.com", "why_recommended": "Clear instruction for banking-style reasoning under time pressure."},
                "best_standard_book": {"title": "Fast Track Objective Arithmetic by Rajesh Verma", "author_publisher": "Arihant Publications", "why_recommended": "Ideal for speedy calculations needed in 15-minute math sections."},
                "best_pyq_source": {"title": "Testbook FCI Manager Previous Year Questions Compilation", "link": "https://testbook.com", "why_recommended": "Memory-based collections with accurate answer keys."},
                "best_mock_source": {"title": "PracticeMock FCI Test Series", "platform": "PracticeMock", "link": "https://practicemock.com", "why_recommended": "Best UI match for the IBPS-administered FCI examination."}
            }
        }
    },

    # 9. Spices Board of India (Ministry of Commerce) (Hidden Gem)
    {
        "opportunity": {
            "id": "spices-board-fo-2026",
            "slug": "spices-board-field-officer-statistical-assistant-2026",
            "title": "Field Officer & Statistical Assistant Recruitment",
            "organization": "Spices Board of India",
            "department": "Ministry of Commerce and Industry, Govt of India",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "Kochi Headquarters, Kerala / Regional Development Offices (Assam, Sikkim, Karnataka, Andhra)",
            "category_tier": "Group B",
            "vacancies_count": 82,
            "vacancies_breakdown": {"UR": 38, "OBC": 22, "SC": 12, "ST": 6, "EWS": 4, "PwD": 2},
            "pay_level": "Pay Level 6 (₹35,400–1,12,400)",
            "salary_range": "₹52,000 – ₹65,000/month",
            "application_start_date": get_past_date(6),
            "application_deadline": get_future_date(28),
            "exam_date": get_future_date(115),
            "days_remaining": 28,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "High-quality central autonomous body position under Ministry of Commerce. Great work-life balance, research & export development mandates, minimal national coaching hype.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "Spices Board Official Portal", "url": "https://www.indianspices.com", "source_type": "Official Portal"},
                {"source_name": "Spices Board Opportunities Circular", "url": "https://www.indianspices.com/opportunities", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["B.Sc Agriculture", "B.Sc Horticulture", "B.Sc Botany", "B.Sc Chemistry", "B.A/B.Sc Statistics", "Any Graduate with Math/Stats"],
            "min_percentage_required": 55.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Field orientation; proficiency in computer application"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Objective Written Test (General + Agriculture/Stats)", "marks": 100, "duration": "90 minutes"},
                {"stage": "Stage 2", "name": "Document Verification & Medical", "marks": 0, "duration": "Qualifying"}
            ],
            "total_marks": 100,
            "negative_marking": "0.25 marks deducted per wrong response",
            "mode": "Written Test / CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Written Test (Out of 100)",
                    "category_scores": {"UR": 64.0, "OBC": 59.5, "SC": 52.0, "ST": 46.5, "EWS": 57.0},
                    "official_source_url": "https://www.indianspices.com/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "63 – 67", "OBC": "58 – 62", "SC": "50 – 55", "ST": "45 – 50", "EWS": "56 – 60"},
                "rationale": "Specialized degree requirement naturally keeps the candidate competition moderate.",
                "factors_considered": ["82 vacancies", "Subject-matter focus on agricultural exports"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Written Test",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Agricultural Sciences & Spices Cultivation",
                            "topics": [
                                {"topic_name": "Major Spices & Export Quality Standards", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Cardamom & Pepper Agronomy", "Pesticide Residue Limits (MRL)", "Organic Certification"]},
                                {"topic_name": "Basic Statistics & Data Processing", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Measures of Central Tendency", "Sampling Methods", "Index Numbers"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "Spices Board Field Officer Solved Question Paper",
                    "download_url": "https://www.indianspices.com/pyq",
                    "source": "Spices Board Kochi",
                    "repeated_concepts": ["Spices Board Act 1986", "Cardamom grading parameters", "Standard deviation calculations"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Handbook of Agriculture by ICAR", "type": "Standard Reference Book", "link": "https://icar.org.in", "why_recommended": "Authoritative coverage of commercial crops, soil management, and post-harvest technology."},
                "best_free_resource": {"title": "Spices Board Package of Practices & Spices Market Reports", "type": "Official Publications", "link": "https://www.indianspices.com", "why_recommended": "Direct source for export statistics and cultivation protocols."},
                "best_youtube_course": {"title": "AgriExam Spices Board & Commodity Boards Series", "channel": "AgriExam", "playlist_url": "https://youtube.com", "why_recommended": "Targeted lectures for commodity boards under Ministry of Commerce."},
                "best_standard_book": {"title": "Fundamentals of Agriculture (Vol 1 & 2) by Arun Katyayan", "author_publisher": "Kushal Publications", "why_recommended": "Clear, concise revision text for agricultural competitive exams."},
                "best_pyq_source": {"title": "Spices Board Exam Archives", "link": "https://indianspices.com", "why_recommended": "Direct official question papers."},
                "best_mock_source": {"title": "AgriMock Test Series for Commodity Boards", "platform": "AgriMock", "link": "https://agrimock.in", "why_recommended": "Focus on agriculture and statistics domain modules."}
            }
        }
    },

    # 10. UPPSC Combined State / Upper Subordinate (State Marquee)
    {
        "opportunity": {
            "id": "uppsc-pcs-2026",
            "slug": "uppsc-combined-state-upper-subordinate-services-2026",
            "title": "Combined State / Upper Subordinate Services Examination (UP PCS 2026)",
            "organization": "Uttar Pradesh Public Service Commission (UPPSC)",
            "department": "Department of Personnel, Govt of Uttar Pradesh",
            "government_level": "State",
            "state": "Uttar Pradesh",
            "location": "Uttar Pradesh (SDM, DSP, BDO, ARTO, Tehsildar)",
            "category_tier": "Group A",
            "vacancies_count": 480,
            "vacancies_breakdown": {"UR": 210, "OBC": 130, "SC": 90, "ST": 10, "EWS": 40, "PwD": 15},
            "pay_level": "Pay Level 10 (₹56,100–1,77,500) to Level 7 (₹44,900–1,42,400)",
            "salary_range": "₹65,000 – ₹1,10,000/month",
            "application_start_date": get_past_date(18),
            "application_deadline": get_future_date(8),
            "exam_date": get_future_date(70),
            "days_remaining": 8,
            "status": "Deadline Approaching",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "UPPSC Official Portal", "url": "https://uppsc.up.nic.in", "source_type": "Official Portal"},
                {"source_name": "UPPSC Notification 2026 PDF", "url": "https://uppsc.up.nic.in/notifications", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 21,
            "max_age": 40,
            "age_relaxation_rules": {"OBC": 5, "SC_ST": 5, "PwD": 15},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.A", "B.Sc", "B.Com", "B.Tech", "LLB"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Candidates from other states are treated as General/UR category", "Physical standards for DSP (Height 165 cm for males)"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Prelims", "name": "GS Paper 1 (Marks 200) & GS Paper 2 CSAT (Qualifying 33%)", "marks": 200, "duration": "2 hours each"},
                {"stage": "Mains", "name": "8 Descriptive Papers (General Hindi, Essay, GS 1 to 6 - incl UP Specific GS 5 & 6)", "marks": 1500, "duration": "3 hours each"},
                {"stage": "Interview", "name": "Personality Test at Prayagraj", "marks": 100, "duration": "25-35 minutes"}
            ],
            "total_marks": 1600,
            "negative_marking": "0.33 marks deducted in Prelims",
            "mode": "OMR (Prelims) + Pen & Paper Descriptive (Mains)",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Prelims GS Paper 1 (Out of 200)",
                    "category_scores": {"UR": 125.0, "OBC": 124.0, "SC": 112.0, "ST": 105.0, "EWS": 123.0},
                    "official_source_url": "https://uppsc.up.nic.in/cutoff-archive"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "122 – 128", "OBC": "120 – 126", "SC": "108 – 114", "ST": "100 – 106", "EWS": "119 – 125"},
                "rationale": "High proportion of factual static GK combined with UP-specific history and culture questions stabilizes the prelims qualifying score.",
                "factors_considered": ["480 vacancies", "1:15 prelims qualification ratio", "0.33 negative marking"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Prelims & Mains: UP Special General Studies (GS 5 & 6)",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Uttar Pradesh History, Culture & Economy",
                            "topics": [
                                {"topic_name": "UP Architecture, Festivals & Folk Traditions", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Awadh Architecture", "Braj & Bundelkhand Traditions", "Sufi & Bhakti heritage"]},
                                {"topic_name": "UP Economy & Infrastructure Projects", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Expressways network", "One District One Product (ODOP)", "UP Defence Industrial Corridor"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2024,
                    "paper_name": "UPPSC PCS Prelims General Studies Paper 1 Solved Booklet",
                    "download_url": "https://uppsc.up.nic.in/previous-papers",
                    "source": "UPPSC Prayagraj",
                    "repeated_concepts": ["UP minerals distribution", "Biosphere reserves in UP", "19th century peasant movements in Awadh"],
                    "difficulty_rating": "Challenging"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Ghatna Chakra Purvavlokan (All Volumes: History, Polity, Geography, Science)", "type": "Solved Paper Series", "link": "https://ghatnachakra.com", "why_recommended": "Indispensable for state PSCs; covers 80% of repeating factual question patterns."},
                "best_free_resource": {"title": "Information & Public Relations Dept UP (UP Suchna Vibhag) Bulletins", "type": "Government Portal", "link": "https://information.up.gov.in", "why_recommended": "Authoritative schemes, budget allocations, and state policy updates."},
                "best_youtube_course": {"title": "Dhyeya IAS UPPSC GS 5 & 6 Complete Lecture Series", "channel": "Dhyeya IAS", "playlist_url": "https://youtube.com", "why_recommended": "Pioneering structured lectures on newly introduced UP special syllabus."},
                "best_standard_book": {"title": "Uttar Pradesh Samagra Adhyayan by Rakesh Saraswat", "author_publisher": "McGraw Hill", "why_recommended": "Comprehensive textbook dedicated to UP state history, geography, and polity."},
                "best_pyq_source": {"title": "Youth Competition Times UPPSC PCS 25 Years Solved Papers", "link": "https://yctbooks.com", "why_recommended": "Precise answer explanations verified against official commission keys."},
                "best_mock_source": {"title": "Drishti IAS UPPSC Prelims Test Series", "platform": "Drishti IAS", "link": "https://drishtiias.com", "why_recommended": "High question quality and bilingual (English/Hindi) format."}
            }
        }
    },

    # 11. NIELIT Scientist 'B' & Scientific Officer (Hidden Gem)
    {
        "opportunity": {
            "id": "nielit-scientist-b-2026",
            "slug": "nielit-meity-scientist-b-2026",
            "title": "Scientist 'B' & Scientific Officer Recruitment (MeitY)",
            "organization": "National Institute of Electronics & Information Technology (NIELIT)",
            "department": "Ministry of Electronics and Information Technology (MeitY)",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "New Delhi / MeitY Attached Offices Nationwide",
            "category_tier": "Group A",
            "vacancies_count": 156,
            "vacancies_breakdown": {"UR": 68, "OBC": 42, "SC": 23, "ST": 11, "EWS": 12, "PwD": 6},
            "pay_level": "Pay Level 10 (₹56,100–1,77,500)",
            "salary_range": "₹85,000 – ₹1,12,000/month",
            "application_start_date": get_past_date(12),
            "application_deadline": get_future_date(14),
            "exam_date": get_future_date(85),
            "days_remaining": 14,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "High-prestige MeitY Group A role with direct written test + interview, bypassing UPSC Civil Services competition.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "NIELIT Official Portal", "url": "https://www.nielit.gov.in", "source_type": "Official Portal"},
                {"source_name": "NIELIT Recruitment Portal", "url": "https://recruit-delhi.nielit.gov.in", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["B.Tech Computer Science", "B.Tech IT", "B.Tech Electronics", "MCA", "M.Sc Computer Science"],
            "min_percentage_required": 60.0,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["65% weightage for Written CBT + 15% for Interview"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "Online OMR/CBT Test (120 questions: 65% Tech, 35% Generic)", "marks": 120, "duration": "3 hours"},
                {"stage": "Stage 2", "name": "Interview", "marks": 30, "duration": "30 minutes"}
            ],
            "total_marks": 150,
            "negative_marking": "0.25 marks deducted per wrong answer",
            "mode": "Online CBT + Interview",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Written Test (Out of 120)",
                    "category_scores": {"UR": 82.5, "OBC": 76.0, "SC": 68.5, "ST": 61.0, "EWS": 74.5},
                    "official_source_url": "https://recruit-delhi.nielit.gov.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "81 – 86", "OBC": "75 – 80", "SC": "66 – 71", "ST": "59 – 64", "EWS": "73 – 78"},
                "rationale": "High computer science technical weightage acts as natural filter.",
                "factors_considered": ["156 vacancies", "1:3 shortlisting for interview"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Written Examination",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Computer Science & Engineering",
                            "topics": [
                                {"topic_name": "Data Structures, Algorithms & OS", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Graph Traversals", "Dynamic Programming", "Process Synchronization", "Virtual Memory"]},
                                {"topic_name": "Cyber Security & Cryptography", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["RSA Algorithm", "Network Firewalls", "SHA Hashing", "PKI Infrastructure"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "NIELIT Scientist 'B' Official Question Booklet",
                    "download_url": "https://recruit-delhi.nielit.gov.in",
                    "source": "NIELIT Examination Cell",
                    "repeated_concepts": ["Dijkstra's shortest path", "Semaphore synchronization", "Diffie-Hellman exchange"],
                    "difficulty_rating": "Challenging"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Gate Smashers & Knowledge Gate YouTube Playlists", "type": "Video Lectures", "link": "https://youtube.com/@GateSmashers", "why_recommended": "Crystal clear explanations of core OS, DBMS, and Network algorithms tested in NIELIT."},
                "best_free_resource": {"title": "GeeksforGeeks CS Core Subject Handbooks", "type": "Free Online Documentation", "link": "https://geeksforgeeks.org", "why_recommended": "Short notes and multiple choice questions tailored for technical recruitments."},
                "best_youtube_course": {"title": "Gate Smashers Operating Systems Complete Course", "channel": "Gate Smashers", "playlist_url": "https://youtube.com", "why_recommended": "90% alignment with NIELIT OS questions."},
                "best_standard_book": {"title": "Operating System Concepts by Galvin", "author_publisher": "Wiley", "why_recommended": "Benchmark textbook for technical questions on deadlocks and paging."},
                "best_pyq_source": {"title": "Made Easy CS Previous Years Solved Papers", "link": "https://madeeasy.in", "why_recommended": "GATE/PSU standard questions matching NIELIT depth."},
                "best_mock_source": {"title": "Testbook NIELIT Scientist B Test Series", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Accurate 120-question 3-hour simulator."}
            }
        }
    },

    # 12. AIIMS CRE (Common Recruitment Exam) Non-Faculty (Hidden Gem)
    {
        "opportunity": {
            "id": "aiims-cre-admin-2026",
            "slug": "aiims-common-recruitment-exam-administrative-2026",
            "title": "Common Recruitment Examination (CRE-AIIMS) Group B & C",
            "organization": "All India Institute of Medical Sciences (AIIMS)",
            "department": "Examination Section, AIIMS New Delhi for All 14 AIIMS Institutes",
            "government_level": "Autonomous Body",
            "state": "All India",
            "location": "Pan-India AIIMS (Delhi, Bhopal, Bhubaneswar, Jodhpur, Patna, Rishikesh, Raipur)",
            "category_tier": "Group B",
            "vacancies_count": 3036,
            "vacancies_breakdown": {"UR": 1280, "OBC": 810, "SC": 450, "ST": 226, "EWS": 270, "PwD": 120},
            "pay_level": "Pay Level 6 (₹35,400–1,12,400) / Level 4 (₹25,500–81,100)",
            "salary_range": "₹42,000 – ₹72,000/month",
            "application_start_date": get_past_date(9),
            "application_deadline": get_future_date(19),
            "exam_date": get_future_date(65),
            "days_remaining": 19,
            "status": "Applications Open",
            "visibility": "Low",
            "is_hidden_gem": True,
            "hidden_gem_rationale": "Over 3,000 Group B & C administrative posts (Assistant Admin Officer, Store Keeper, Office Assistant) across AIIMS hospitals. Single CBT exam with fast allotment, rarely highlighted outside medical exam channels.",
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "AIIMS Exams Official Portal", "url": "https://www.aiimsexams.ac.in", "source_type": "Official Portal"},
                {"source_name": "CRE-AIIMS 2026 Notification PDF", "url": "https://www.aiimsexams.ac.in/info/cre_aiims.html", "source_type": "Gazette PDF"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Com", "B.Sc", "B.Tech", "B.A", "Diploma in Pharmacy/Materials Management"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Typing speed of 35 wpm in English or 30 wpm in Hindi for Office Assistant"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Stage 1", "name": "General CBT (80 MCQs: General Awareness, Aptitude, English, Basic Computers)", "marks": 80, "duration": "90 minutes"},
                {"stage": "Stage 2", "name": "Skill Test / Typing Test (Qualifying nature)", "marks": 0, "duration": "10 minutes"}
            ],
            "total_marks": 80,
            "negative_marking": "0.25 marks deducted per wrong response",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "CBT (Out of 80)",
                    "category_scores": {"UR": 56.5, "OBC": 51.0, "SC": 44.5, "ST": 38.0, "EWS": 49.5},
                    "official_source_url": "https://www.aiimsexams.ac.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "55 – 60", "OBC": "49 – 54", "SC": "43 – 47", "ST": "36 – 41", "EWS": "48 – 53"},
                "rationale": "High vacancy count (3,000+) across multiple AIIMS branches keeps qualifying score accessible.",
                "factors_considered": ["3036 total vacancies", "80-mark concise testing pattern"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "CBT General Knowledge & Office Aptitude",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Hospital Administration & Basic Healthcare Governance",
                            "topics": [
                                {"topic_name": "Ayushman Bharat & Health Missions", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["PMJAY Scheme", "National Health Mission", "Basic Medical Inventory Terms"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "CRE-AIIMS Official CBT Master Question Paper",
                    "download_url": "https://www.aiimsexams.ac.in",
                    "source": "AIIMS Examination Section",
                    "repeated_concepts": ["Health schemes budget", "Inventory FIFO/LIFO rules for Store Keeper", "MS Word shortcuts"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Lucent General Knowledge + Speedy Current Affairs", "type": "Book", "link": "https://aiimsexams.ac.in", "why_recommended": "Perfect for the 40-mark General Aptitude & GK section."},
                "best_free_resource": {"title": "Ministry of Health & Family Welfare Annual Dashboard", "type": "Government Site", "link": "https://mohfw.gov.in", "why_recommended": "Accurate numbers on primary and tertiary healthcare programs."},
                "best_youtube_course": {"title": "Rojgar with Ankit CRE AIIMS Complete Batch", "channel": "Rojgar with Ankit", "playlist_url": "https://youtube.com", "why_recommended": "Covers both Hindi/English medium student requirements."},
                "best_standard_book": {"title": "Arihant Fast Track Objective Arithmetic", "author_publisher": "Arihant", "why_recommended": "Quick revision for the quantitative aptitude section."},
                "best_pyq_source": {"title": "AIIMS CRE Previous Papers by Youth Competition Times", "link": "https://yctbooks.com", "why_recommended": "Official shift-wise compilation."},
                "best_mock_source": {"title": "Testbook AIIMS Non-Faculty Mock Tests", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Timed 90-minute simulation with immediate ranking."}
            }
        }
    },

    # 13. RRB NTPC (Marquee Central Railways)
    {
        "opportunity": {
            "id": "rrb-ntpc-2026",
            "slug": "rrb-non-technical-popular-categories-2026",
            "title": "Non-Technical Popular Categories (RRB NTPC - Graduate & Undergraduate)",
            "organization": "Railway Recruitment Control Board (RRB)",
            "department": "Ministry of Railways, Govt of India",
            "government_level": "Central",
            "state": "All India",
            "location": "Pan-India 21 Railway Zones (Northern, Western, Southern, Eastern, Central)",
            "category_tier": "Group C",
            "vacancies_count": 11558,
            "vacancies_breakdown": {"UR": 4850, "OBC": 3120, "SC": 1730, "ST": 860, "EWS": 998, "PwD": 460},
            "pay_level": "Pay Level 2 to Level 6 (Station Master: ₹35,400, Goods Train Manager: ₹29,200)",
            "salary_range": "₹35,000 – ₹68,000/month (Plus Railway travel passes and allowances)",
            "application_start_date": get_past_date(22),
            "application_deadline": get_future_date(6),
            "exam_date": get_future_date(75),
            "days_remaining": 6,
            "status": "Deadline Approaching",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "Indian Railways Official Portal", "url": "https://indianrailways.gov.in", "source_type": "Official Portal"},
                {"source_name": "RRB Centralised Employment Notice (CEN)", "url": "https://rrbcdg.gov.in", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 18,
            "max_age": 33,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "12th Pass (for Level 2/3 Posts)", "B.Tech", "B.Sc", "B.Com", "B.A"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["A2 medical fitness standard for Station Master (Vision 6/9 without glasses)"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "CBT 1", "name": "1st Stage Computer Based Test (Screening)", "marks": 100, "duration": "90 minutes"},
                {"stage": "CBT 2", "name": "2nd Stage Computer Based Test (Level-wise)", "marks": 120, "duration": "90 minutes"},
                {"stage": "CBAT", "name": "Computer Based Aptitude Test (for Station Master) / Typing Skill Test", "marks": 0, "duration": "Qualifying"}
            ],
            "total_marks": 120,
            "negative_marking": "0.33 marks deducted per wrong answer",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2022,
                    "stage": "CBT 1 Normalized Score (Out of 100 - RRB Chandigarh)",
                    "category_scores": {"UR": 74.5, "OBC": 68.2, "SC": 62.1, "ST": 56.4, "EWS": 66.8},
                    "official_source_url": "https://rrbcdg.gov.in/cutoffs"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "72 – 78", "OBC": "66 – 72", "SC": "60 – 65", "ST": "54 – 59", "EWS": "65 – 70"},
                "rationale": "Zone-wise normalization variance; high General Awareness weighting (40 marks in CBT 1).",
                "factors_considered": ["11,558 vacancies across 21 RRBs", "1:20 qualification for CBT 2"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "CBT 1 & CBT 2",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "General Awareness & Science",
                            "topics": [
                                {"topic_name": "Physics, Chemistry & Biology (Class 10 CBSE)", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Newton's Laws & Optics", "Periodic Table & Chemical Reactions", "Human Diseases & Vitamins"]},
                                {"topic_name": "Indian Railways History & Culture", "weightage": "Medium", "frequency": "Frequently Tested", "subtopics": ["Railway Zones & Headquarters", "Vande Bharat / Dedicated Freight Corridors", "First Train 1853"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2022,
                    "paper_name": "RRB NTPC CBT 2 Official Question Paper All Levels",
                    "download_url": "https://rrbcdg.gov.in",
                    "source": "Railway Recruitment Board",
                    "repeated_concepts": ["Railway budget merger", "Ohm's law circuits", "Calendar & clock puzzles"],
                    "difficulty_rating": "Moderate"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "Speedy Railway Samanya Adhyayan (General Studies)", "type": "Book", "link": "https://indianrailways.gov.in", "why_recommended": "The most widely used factual GK repository for Indian Railway exams."},
                "best_free_resource": {"title": "NCERT Science Exemplar Class 9 & 10", "type": "Official NCERT PDFs", "link": "https://ncert.nic.in", "why_recommended": "Direct source for numerical physics and chemical reaction questions in RRB."},
                "best_youtube_course": {"title": "Exampur Railway Special Free Live Classes", "channel": "Exampur", "playlist_url": "https://youtube.com", "why_recommended": "High-intensity practice batches specifically designed for Railway CBT patterns."},
                "best_standard_book": {"title": "S.K. Mangal / Rukmini Platform Railway Science Vol 1 & 2", "author_publisher": "Platform Publication", "why_recommended": "Contains 5,000+ TCS Railway Science PYQs with diagrammatic solutions."},
                "best_pyq_source": {"title": "Youth Competition Times Railway NTPC Solved Papers", "link": "https://yctbooks.com", "why_recommended": "Shift-by-shift coverage with normalized cutoff insights."},
                "best_mock_source": {"title": "Testbook Railway Pass Pro Series", "platform": "Testbook", "link": "https://testbook.com", "why_recommended": "Exact replica of RRB TCS software interface."}
            }
        }
    },

    # 14. IBPS Probationary Officers (Banking Marquee)
    {
        "opportunity": {
            "id": "ibps-po-2026",
            "slug": "ibps-crp-po-mt-xv-2026",
            "title": "Probationary Officers / Management Trainees (IBPS PO / MT)",
            "organization": "Institute of Banking Personnel Selection (IBPS)",
            "department": "Participating Public Sector Banks (PNB, BoB, Canara, Union Bank)",
            "government_level": "Central",
            "state": "All India",
            "location": "Pan-India PSU Bank Branches",
            "category_tier": "Group A",
            "vacancies_count": 4455,
            "vacancies_breakdown": {"UR": 1850, "OBC": 1190, "SC": 670, "ST": 335, "EWS": 410, "PwD": 180},
            "pay_level": "Officer Scale 1 (Basic: ₹36,000, Gross: ₹68,000+)",
            "salary_range": "₹65,000 – ₹78,000/month (Plus leased accommodation)",
            "application_start_date": get_past_date(10),
            "application_deadline": get_future_date(21),
            "exam_date": get_future_date(70),
            "days_remaining": 21,
            "status": "Applications Open",
            "visibility": "High",
            "is_hidden_gem": False,
            "hidden_gem_rationale": None,
            "language_accessibility": "English/Hindi Accessible",
            "sources": [
                {"source_name": "IBPS Official Portal", "url": "https://www.ibps.in", "source_type": "Official Portal"},
                {"source_name": "IBPS CRP PO/MT Detailed Advertisement", "url": "https://www.ibps.in/index.php/crp-po-mt-xv/", "source_type": "Official Portal"}
            ],
            "last_verified_at": datetime.now(timezone.utc).isoformat(),
            "verification_status": "Verified"
        },
        "eligibility": {
            "min_age": 20,
            "max_age": 30,
            "age_relaxation_rules": {"OBC": 3, "SC_ST": 5, "PwD": 10},
            "education_level": "Graduate",
            "degrees_accepted": ["Any Graduate", "B.Com", "B.Tech", "B.A", "B.Sc", "BBA"],
            "min_percentage_required": None,
            "experience_required_years": 0.0,
            "nationality_requirements": "Citizen of India",
            "special_requirements": ["Sectional cutoffs in both Prelims and Mains"]
        },
        "exam_structure": {
            "stages": [
                {"stage": "Prelims", "name": "Objective Online Test (English, Quant, Reasoning with Sectional Timers)", "marks": 100, "duration": "60 minutes"},
                {"stage": "Mains", "name": "Objective Test (200 marks) + English Descriptive Essay/Letter (25 marks)", "marks": 225, "duration": "3.5 hours"},
                {"stage": "Interview", "name": "Common Interview at Participating Bank nodal centers", "marks": 100, "duration": "20 minutes"}
            ],
            "total_marks": 325,
            "negative_marking": "0.25 marks deducted per wrong answer",
            "mode": "Online CBT",
            "language_modes": ["English", "Hindi"]
        },
        "cutoffs": {
            "historical_cutoffs": [
                {
                    "year": 2023,
                    "stage": "Prelims Overall Cutoff (Out of 100)",
                    "category_scores": {"UR": 54.25, "OBC": 54.25, "SC": 49.0, "ST": 43.0, "EWS": 54.25},
                    "official_source_url": "https://www.ibps.in/results"
                }
            ],
            "expected_cutoff": {
                "label": "ESTIMATED — NOT OFFICIAL",
                "estimated_range": {"UR": "53 – 57", "OBC": "53 – 57", "SC": "47 – 51", "ST": "41 – 45", "EWS": "53 – 57"},
                "rationale": "IBPS Prelims cutoff strictly reflects 20-minute sectional pressure and overall question standard.",
                "factors_considered": ["4455 vacancies", "1:10 shortlisting for Mains"]
            }
        },
        "prep_dossier": {
            "syllabus_tree": [
                {
                    "stage_name": "Mains Examination",
                    "stage_order": 1,
                    "subjects": [
                        {
                            "subject_name": "Banking & Financial Awareness",
                            "topics": [
                                {"topic_name": "Monetary Policy & RBI Regulations", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Repo & Reverse Repo", "Priority Sector Lending (PSL) Targets", "Basel III Norms", "Prompt Corrective Action (PCA)"]},
                                {"topic_name": "High-Level Logical Puzzles", "weightage": "High", "frequency": "Frequently Tested", "subtopics": ["Floor with Flat Puzzles", "Month-Date Box Puzzles", "Coded Blood Relations", "Critical Reasoning"]}
                            ]
                        }
                    ]
                }
            ],
            "pyq_collection": [
                {
                    "year": 2023,
                    "paper_name": "IBPS PO Prelims & Mains Memory-Based Solved Paper",
                    "download_url": "https://www.ibps.in",
                    "source": "IBPS Resource Wing",
                    "repeated_concepts": ["Sectional cutoffs strategy", "Caselet DI", "Banking Ombudsman Scheme 2021"],
                    "difficulty_rating": "High Difficulty"
                }
            ],
            "ranked_resources": {
                "best_overall": {"title": "AffairsCloud Current Affairs & Banking Awareness PDF", "type": "Digital Subscription", "link": "https://affairscloud.com", "why_recommended": "Over 90% of Banking General Awareness questions match AffairsCloud monthly dossiers."},
                "best_free_resource": {"title": "RBI Bulletin & Monetary Policy Reports", "type": "Official RBI Publications", "link": "https://rbi.org.in", "why_recommended": "Direct source for financial definitions and banking regulation amendments."},
                "best_youtube_course": {"title": "Ankush Lamba Puzzles for Banking Exams", "channel": "Banking Chronicle", "playlist_url": "https://youtube.com", "why_recommended": "1000 Puzzles Series indispensable for mastering tough Mains seating arrangements."},
                "best_standard_book": {"title": "A Modern Approach to Verbal & Non-Verbal Reasoning by R.S. Aggarwal", "author_publisher": "S. Chand", "why_recommended": "Comprehensive foundation for all logic sections."},
                "best_pyq_source": {"title": "Disha Publications 101 Speed Tests & IBPS PO Solved Papers", "link": "https://dishapublication.com", "why_recommended": "Precise sectional time tracking advice."},
                "best_mock_source": {"title": "Oliveboard Banking Elite Test Series", "platform": "Oliveboard", "link": "https://oliveboard.in", "why_recommended": "Recognized as closest in difficulty to the actual IBPS PO Mains level."}
            }
        }
    }
]

def seed():
    print("Initializing Database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        total_seeded = 0
        for item in SEEDED_OPPORTUNITIES:
            opp_data = item["opportunity"]
            existing = db.query(Opportunity).filter(Opportunity.id == opp_data["id"]).first()
            if existing:
                print(f"Updating existing: {opp_data['title']}")
                for k, v in opp_data.items():
                    setattr(existing, k, v)
                opp_record = existing
            else:
                print(f"Inserting new opportunity: {opp_data['title']}")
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

            total_seeded += 1

        db.commit()
        print(f"SUCCESS: Successfully seeded {total_seeded} comprehensive government opportunities.")
    except Exception as e:
        db.rollback()
        print(f"ERROR while seeding: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed()
