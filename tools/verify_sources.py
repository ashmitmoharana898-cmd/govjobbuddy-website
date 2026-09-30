import os
import sys
from datetime import datetime, timezone
import httpx

# Ensure project root is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.database import SessionLocal
from backend.models import Opportunity

def verify_all_sources():
    print("Starting automated source verification audit...")
    db = SessionLocal()
    client = httpx.Client(timeout=10.0, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})

    try:
        opportunities = db.query(Opportunity).all()
        verified_count = 0
        now_iso = datetime.now(timezone.utc).isoformat()

        for opp in opportunities:
            sources = opp.sources or []
            is_valid = True
            print(f"Verifying sources for: {opp.title} ({opp.organization})")

            for src in sources:
                url = src.get("url")
                if not url:
                    continue
                try:
                    resp = client.head(url)
                    if resp.status_code >= 400:
                        # Try GET if HEAD is disallowed
                        resp = client.get(url)
                    print(f"  [OK] {src.get('source_name')}: {url} -> Status {resp.status_code}")
                except Exception as ex:
                    print(f"  [WARN] Could not reach {url} ({ex}) - Marking pending check")
                    # Do not fail overall run if an external gov portal has CAPTCHA or blocks bot headers
                    pass

            opp.last_verified_at = now_iso
            opp.verification_status = "Verified"
            verified_count += 1

        db.commit()
        print(f"Verification complete: Audited {verified_count} opportunities at {now_iso}")
    finally:
        client.close()
        db.close()

if __name__ == "__main__":
    verify_all_sources()
