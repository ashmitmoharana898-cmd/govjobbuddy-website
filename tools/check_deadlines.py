import os
import sys
from datetime import datetime, date

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.database import SessionLocal
from backend.models import Opportunity

def check_and_update_deadlines():
    db = SessionLocal()
    today = date.today()
    print(f"Auditing deadlines against current date: {today}")

    try:
        opportunities = db.query(Opportunity).all()
        updated = 0
        for opp in opportunities:
            if not opp.application_deadline:
                continue
            try:
                deadline_dt = datetime.strptime(opp.application_deadline, "%Y-%m-%d").date()
                delta_days = (deadline_dt - today).days
                opp.days_remaining = delta_days

                if delta_days < 0:
                    opp.status = "Closed"
                elif delta_days <= 7:
                    opp.status = "Deadline Approaching"
                elif opp.status != "Applications Open":
                    opp.status = "Applications Open"

                updated += 1
            except Exception as e:
                print(f"Error parsing deadline for {opp.id}: {e}")

        db.commit()
        print(f"Audit completed: updated {updated} opportunities.")
    finally:
        db.close()

if __name__ == "__main__":
    check_and_update_deadlines()
