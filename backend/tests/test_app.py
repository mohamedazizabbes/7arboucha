from tests.conftest import as_

APP = "/app/demo-fatma-app"


def test_phone_events_reach_the_portal(client):
    r = client.post(f"{APP}/events", json={"kind": "dose", "source": "family", "data": {"med_id": "pred", "status": "taken"}})
    assert r.status_code == 201 and r.json()["event"]["verified"] is False
    grid = client.get("/patients/fatma/doses", headers=as_("trabelsi")).json()
    assert {r["med"]["id"]: r["cells"] for r in grid["rows"]}["pred"][-1] == "family"


def test_family_sees_family_alerts_only(client):
    client.post(f"{APP}/events", json={"kind": "reading", "source": "meter", "data": {"mg_dl": 62, "context": "evening"}})
    rules = [a["rule"] for a in client.get(f"{APP}/alerts").json()]
    assert rules == ["low_reading"]  # zone_overuse and taper review stay with the clinicians
    assert client.get(f"{APP}/alerts", params={"audience": "clinician"}).status_code == 403


def test_phone_cannot_post_cgm_or_use_unknown_link(client):
    cgm = {"kind": "reading", "source": "cgm", "data": {"mg_dl": 50, "context": "cgm"}}
    assert client.post(f"{APP}/events", json=cgm).status_code == 422
    assert client.get("/app/guess/alerts").status_code == 404
