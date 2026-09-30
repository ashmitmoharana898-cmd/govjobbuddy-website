import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_list_opportunities():
    response = client.get("/api/opportunities")
    assert response.status_code == 200
    items = response.json()
    assert len(items) >= 10
    # Check required fields
    first = items[0]
    assert "title" in first
    assert "organization" in first
    assert "visibility" in first
    assert "days_remaining" in first

def test_hidden_gems_filter():
    response = client.get("/api/opportunities?is_hidden_gem=true")
    assert response.status_code == 200
    items = response.json()
    assert len(items) >= 5
    for item in items:
        assert item["is_hidden_gem"] is True
        assert item["hidden_gem_rationale"] is not None

def test_opportunity_deep_detail():
    response = client.get("/api/opportunities/csir-case-2026")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == "csir-case-2026"
    assert data["eligibility"] is not None
    assert data["cutoffs"] is not None
    assert data["prep_dossier"] is not None

    # Verify official vs estimated cutoff separation
    cutoffs = data["cutoffs"]
    assert len(cutoffs["historical_cutoffs"]) > 0
    assert cutoffs["expected_cutoff"]["label"] == "ESTIMATED — NOT OFFICIAL"
    assert "rationale" in cutoffs["expected_cutoff"]

def test_recommendation_engine():
    profile = {
        "age": 27,
        "education_level": "Graduate",
        "degree": "B.Tech Computer Science",
        "category": "OBC",
        "home_state": "Delhi",
        "willing_to_relocate": True,
        "study_hours_per_day": 5
    }
    response = client.post("/api/recommendations", json=profile)
    assert response.status_code == 200
    matches = response.json()
    assert len(matches) > 0
    top = matches[0]
    assert "match_score" in top
    assert "eligibility_reasons" in top
    assert len(top["eligibility_reasons"]) > 0

def test_notifications_feed():
    response = client.get("/api/notifications")
    assert response.status_code == 200
    notifs = response.json()
    assert len(notifs) > 0

def test_cyclical_opportunities():
    # Test Bi-Annual (Every 6 Months)
    res_6m = client.get("/api/opportunities?recurrence_cycle=Every 6 Months")
    assert res_6m.status_code == 200
    items_6m = res_6m.json()
    assert len(items_6m) >= 3
    for item in items_6m:
        assert "6 Months" in item["recurrence_cycle"]
        assert item["next_expected_cycle"] is not None

    # Test Quarterly (Every 3 Months)
    res_3m = client.get("/api/opportunities?recurrence_cycle=Every 3 Months")
    assert res_3m.status_code == 200
    items_3m = res_3m.json()
    assert len(items_3m) >= 2
    for item in items_3m:
        assert "3 Months" in item["recurrence_cycle"]

