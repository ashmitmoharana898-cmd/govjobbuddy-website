# GEMINI.md - Project Constitution & Behavioral Invariants

## 1. Project Identity & North Star
**Project:** GovJobBuddy (India Government Jobs & Competitive Exam Research Platform)  
**North Star:** A unified, research-backed discovery and preparation platform that helps Indian aspirants discover marquee and lesser-known, high-potential government vacancies across Central and State levels, understand true competition and eligibility, and initiate structured exam preparation with one click.

---

## 2. Immutable Behavioral Invariants & "Do Not" Constraints
1. **Never Invent Information:** If eligibility, vacancy counts, or cutoffs are not officially notified or verified, mark them explicitly as `"Unknown"`, `"Not Announced"`, or `"Pending Official Notification"`. Never guess numbers.
2. **Strict Separation of Official vs. Estimated:**
   - Official cutoffs must be tagged `OFFICIAL` with publication source and year.
   - Predictions/Expected cutoffs must be prominently tagged `ESTIMATED — NOT OFFICIAL` with an explicit evidentiary rationale.
3. **Primary Source Hierarchy:** Official gazettes, recruitment board portals (UPSC, SSC, State PSCs, autonomous boards), and signed departmental notification PDFs take absolute priority over aggregators or third-party coaching blogs.
4. **Language Filter Invariant:** English and Hindi accessibility is primary. Vacancies requiring a compulsory regional language (e.g. Tamil, Telugu, Malayalam, Marathi) must never be in the default recommended feed without an explicit regional language badge and filter toggle.
5. **No Blind Equivalence:** "Low visibility" does not automatically mean "low competition". Differentiate visibility (media coverage/portal popularity) from actual competition (applicants per seat).
6. **Progressive Disclosure:** Main dashboard displays only essential cards and urgent filters; deep dossiers (syllabi, PYQs, cutoffs, resources) are disclosed on the Exam Page or Prep Cockpit.

---

## 3. Core Data Schemas (JSON Specification)

### 3.1 `Opportunity` Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Opportunity",
  "type": "object",
  "required": [
    "id",
    "slug",
    "title",
    "organization",
    "government_level",
    "category_tier",
    "vacancies_count",
    "application_start_date",
    "application_deadline",
    "status",
    "visibility",
    "language_accessibility",
    "sources",
    "last_verified_at"
  ],
  "properties": {
    "id": { "type": "string" },
    "slug": { "type": "string" },
    "title": { "type": "string" },
    "organization": { "type": "string" },
    "department": { "type": "string" },
    "government_level": { "type": "string", "enum": ["Central", "State", "PSU", "Autonomous Body", "Defense/Paramilitary"] },
    "state": { "type": "string" },
    "location": { "type": "string" },
    "category_tier": { "type": "string", "enum": ["Group A", "Group B", "Group C"] },
    "vacancies_count": { "type": "integer" },
    "vacancies_breakdown": {
      "type": "object",
      "properties": {
        "UR": { "type": "integer" },
        "OBC": { "type": "integer" },
        "SC": { "type": "integer" },
        "ST": { "type": "integer" },
        "EWS": { "type": "integer" },
        "PwD": { "type": "integer" }
      }
    },
    "pay_level": { "type": "string" },
    "salary_range": { "type": "string" },
    "application_start_date": { "type": "string", "format": "date" },
    "application_deadline": { "type": "string", "format": "date" },
    "exam_date": { "type": ["string", "null"] },
    "days_remaining": { "type": "integer" },
    "status": {
      "type": "string",
      "enum": [
        "Opening Soon",
        "Applications Open",
        "Deadline Approaching",
        "Exam Coming Soon",
        "Admit Card Released",
        "Answer Key Released",
        "Result Pending",
        "Result Released",
        "Closed"
      ]
    },
    "visibility": { "type": "string", "enum": ["High", "Medium", "Low"] },
    "is_hidden_gem": { "type": "boolean" },
    "hidden_gem_rationale": { "type": "string" },
    "language_accessibility": {
      "type": "string",
      "enum": [
        "English/Hindi Accessible",
        "Regional Language Required",
        "Regional Language Optional",
        "Regional Language Paper Involved"
      ]
    },
    "sources": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["source_name", "url", "source_type"],
        "properties": {
          "source_name": { "type": "string" },
          "url": { "type": "string", "format": "uri" },
          "source_type": { "type": "string", "enum": ["Official Portal", "Gazette PDF", "Recruitment Board", "Exam Notice"] }
        }
      }
    },
    "last_verified_at": { "type": "string", "format": "date-time" },
    "verification_status": { "type": "string", "enum": ["Verified", "Discrepancy Detected", "Pending Check"] }
  }
}
```

### 3.2 `Eligibility` Schema
```json
{
  "title": "Eligibility",
  "type": "object",
  "required": ["opportunity_id", "min_age", "max_age", "education_level", "degrees_accepted"],
  "properties": {
    "opportunity_id": { "type": "string" },
    "min_age": { "type": "integer" },
    "max_age": { "type": "integer" },
    "age_relaxation_rules": {
      "type": "object",
      "properties": {
        "OBC": { "type": "integer" },
        "SC_ST": { "type": "integer" },
        "PwD": { "type": "integer" },
        "Ex_Servicemen": { "type": "integer" }
      }
    },
    "education_level": { "type": "string", "enum": ["10th Pass", "12th Pass", "Diploma", "Graduate", "Postgraduate", "PhD"] },
    "degrees_accepted": { "type": "array", "items": { "type": "string" } },
    "min_percentage_required": { "type": ["number", "null"] },
    "experience_required_years": { "type": "number", "default": 0 },
    "nationality_requirements": { "type": "string", "default": "Citizen of India" },
    "special_requirements": { "type": "array", "items": { "type": "string" } }
  }
}
```

### 3.3 `PreparationDossier` (Syllabus, PYQ, Ranked Resources)
```json
{
  "title": "PreparationDossier",
  "type": "object",
  "required": ["opportunity_id", "syllabus_tree", "pyq_collection", "ranked_resources"],
  "properties": {
    "opportunity_id": { "type": "string" },
    "syllabus_tree": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["stage_name", "subjects"],
        "properties": {
          "stage_name": { "type": "string" },
          "stage_order": { "type": "integer" },
          "subjects": {
            "type": "array",
            "items": {
              "type": "object",
              "required": ["subject_name", "topics"],
              "properties": {
                "subject_name": { "type": "string" },
                "topics": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "required": ["topic_name", "weightage", "frequency"],
                    "properties": {
                      "topic_name": { "type": "string" },
                      "weightage": { "type": "string", "enum": ["High", "Medium", "Low"] },
                      "frequency": { "type": "string", "enum": ["Frequently Tested", "Regular", "Occasional"] },
                      "subtopics": { "type": "array", "items": { "type": "string" } }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "pyq_collection": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["year", "paper_name", "download_url", "source"],
        "properties": {
          "year": { "type": "integer" },
          "paper_name": { "type": "string" },
          "download_url": { "type": "string" },
          "solution_url": { "type": ["string", "null"] },
          "source": { "type": "string" },
          "repeated_concepts": { "type": "array", "items": { "type": "string" } },
          "difficulty_rating": { "type": "string", "enum": ["Easy", "Moderate", "Challenging", "High Difficulty"] }
        }
      }
    },
    "ranked_resources": {
      "type": "object",
      "properties": {
        "best_overall": { "type": "object", "properties": { "title": { "type": "string" }, "type": { "type": "string" }, "link": { "type": "string" }, "why_recommended": { "type": "string" } } },
        "best_free_resource": { "type": "object", "properties": { "title": { "type": "string" }, "type": { "type": "string" }, "link": { "type": "string" }, "why_recommended": { "type": "string" } } },
        "best_youtube_course": { "type": "object", "properties": { "channel": { "type": "string" }, "playlist_url": { "type": "string" }, "why_recommended": { "type": "string" } } },
        "best_standard_book": { "type": "object", "properties": { "title": { "type": "string" }, "author_publisher": { "type": "string" }, "why_recommended": { "type": "string" } } },
        "best_pyq_source": { "type": "object", "properties": { "title": { "type": "string" }, "link": { "type": "string" }, "why_recommended": { "type": "string" } } },
        "best_mock_source": { "type": "object", "properties": { "platform": { "type": "string" }, "link": { "type": "string" }, "why_recommended": { "type": "string" } } }
      }
    }
  }
}
```

### 3.4 `Cutoffs` Schema
```json
{
  "title": "Cutoffs",
  "type": "object",
  "required": ["opportunity_id", "historical_cutoffs", "expected_cutoff"],
  "properties": {
    "opportunity_id": { "type": "string" },
    "historical_cutoffs": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["year", "stage", "category_scores", "official_source_url"],
        "properties": {
          "year": { "type": "integer" },
          "stage": { "type": "string" },
          "category_scores": {
            "type": "object",
            "properties": {
              "UR": { "type": "number" },
              "OBC": { "type": "number" },
              "SC": { "type": "number" },
              "ST": { "type": "number" },
              "EWS": { "type": "number" }
            }
          },
          "official_source_url": { "type": "string" }
        }
      }
    },
    "expected_cutoff": {
      "type": "object",
      "required": ["label", "estimated_range", "rationale", "factors_considered"],
      "properties": {
        "label": { "type": "string", "enum": ["ESTIMATED — NOT OFFICIAL"] },
        "estimated_range": {
          "type": "object",
          "properties": {
            "UR": { "type": "string" },
            "OBC": { "type": "string" },
            "SC": { "type": "string" },
            "ST": { "type": "string" },
            "EWS": { "type": "string" }
          }
        },
        "rationale": { "type": "string" },
        "factors_considered": { "type": "array", "items": { "type": "string" } }
      }
    }
  }
}
```

---

## 4. Architectural Contracts
- **Data Ingestion & Verification Engine:** Lives in `backend/` with atomic scripts in `tools/` and `backend/services/`.
- **API Contracts:** RESTful endpoints adhering strictly to above JSON schemas.
- **Frontend Layer:** Responsive Progressive Web App (PWA) in `frontend/` powered by React + Vite, styled with modern Gov-Intelligence design tokens.
- **Intermediate Storage:** Ephemeral scrapes and staging raw files stored in `.tmp/`.
