import sqlite3
import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "backend", "govjobbuddy.db")
OUTPUT_DIR = os.path.join(BASE_DIR, ".tmp")
OUTPUT_FILE = os.path.join(OUTPUT_DIR, "sqlite_export.json")

os.makedirs(OUTPUT_DIR, exist_ok=True)

con = sqlite3.connect(DB_PATH)
con.row_factory = sqlite3.Row
cur = con.cursor()

def parse_json_if_str(val):
    if val is None:
        return None
    if isinstance(val, (dict, list)):
        return val
    if isinstance(val, str):
        try:
            return json.loads(val)
        except Exception:
            return val
    return val

# 1. Opportunities
cur.execute("SELECT * FROM opportunities;")
opp_rows = cur.fetchall()
opportunities = []
for r in opp_rows:
    item = dict(r)
    item["is_hidden_gem"] = bool(item.get("is_hidden_gem"))
    item["vacancies_breakdown"] = parse_json_if_str(item.get("vacancies_breakdown"))
    item["sources"] = parse_json_if_str(item.get("sources")) or []
    opportunities.append(item)

# 2. Eligibility
cur.execute("SELECT * FROM eligibility_criteria;")
elig_rows = cur.fetchall()
eligibility = []
for r in elig_rows:
    item = dict(r)
    item["age_relaxation_rules"] = parse_json_if_str(item.get("age_relaxation_rules"))
    item["degrees_accepted"] = parse_json_if_str(item.get("degrees_accepted")) or []
    item["special_requirements"] = parse_json_if_str(item.get("special_requirements"))
    eligibility.append(item)

# 3. Exam Structures
cur.execute("SELECT * FROM exam_structures;")
exam_rows = cur.fetchall()
exam_structures = []
for r in exam_rows:
    item = dict(r)
    item["stages"] = parse_json_if_str(item.get("stages")) or []
    item["language_modes"] = parse_json_if_str(item.get("language_modes")) or []
    exam_structures.append(item)

# 4. Cutoffs
cur.execute("SELECT * FROM cutoffs;")
cutoff_rows = cur.fetchall()
cutoffs = []
for r in cutoff_rows:
    item = dict(r)
    item["historical_cutoffs"] = parse_json_if_str(item.get("historical_cutoffs")) or []
    item["expected_cutoff"] = parse_json_if_str(item.get("expected_cutoff")) or {}
    cutoffs.append(item)

# 5. Preparation Dossiers
cur.execute("SELECT * FROM preparation_dossiers;")
prep_rows = cur.fetchall()
prep_dossiers = []
for r in prep_rows:
    item = dict(r)
    item["syllabus_tree"] = parse_json_if_str(item.get("syllabus_tree")) or []
    item["pyq_collection"] = parse_json_if_str(item.get("pyq_collection")) or []
    item["ranked_resources"] = parse_json_if_str(item.get("ranked_resources")) or {}
    prep_dossiers.append(item)

# 6. Notifications
cur.execute("SELECT * FROM notifications;")
notif_rows = cur.fetchall()
notifications = []
for r in notif_rows:
    item = dict(r)
    item["is_read"] = bool(item.get("is_read"))
    notifications.append(item)

con.close()

export_payload = {
    "opportunities": opportunities,
    "eligibility_criteria": eligibility,
    "exam_structures": exam_structures,
    "cutoffs": cutoffs,
    "preparation_dossiers": prep_dossiers,
    "notifications": notifications
}

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(export_payload, f, indent=2, ensure_ascii=False)

print(f"Exported clean SQLite data to {OUTPUT_FILE}:")
for k, v in export_payload.items():
    print(f"  - {k}: {len(v)} records")
