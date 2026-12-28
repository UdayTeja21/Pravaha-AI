from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_dashboard_endpoint() -> None:
    resp = client.get("/api/v1/dashboard")
    assert resp.status_code == 200
    data = resp.json()
    assert "attentionActions" in data
    assert "completionRate" in data
    assert "recentActivities" in data


def test_documents_upload_and_delete() -> None:
    resp = client.post(
        "/api/v1/documents",
        files={"file": ("circular_test.txt", b"Submit science fair form by Friday.", "text/plain")},
    )
    assert resp.status_code == 200
    doc = resp.json()
    assert doc["fileName"] == "circular_test.txt"
    assert doc["pageCount"] == 1

    del_resp = client.delete(f"/api/v1/documents/{doc['id']}")
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] is True


def test_actions_and_settings_roundtrip() -> None:
    actions = client.get("/api/v1/actions").json()
    assert len(actions) >= 1

    settings_resp = client.get("/api/v1/settings")
    assert settings_resp.status_code == 200
    assert settings_resp.json()["preferredLanguage"] in ("te-IN", "en-IN", "hi-IN")
