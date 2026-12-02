from tests.conftest import as_


def test_health(client):
    assert client.get("/health").json() == {"status": "ok", "today": "2026-12-09"}


def test_header_required_and_care_team_enforced(client):
    assert client.get("/patients").status_code == 401
    assert client.get("/patients", headers=as_("nobody")).status_code == 401
    assert client.get("/patients/salma", headers=as_("gharsalli")).status_code == 403
    assert client.get("/patients/zzz", headers=as_("trabelsi")).status_code == 404


def test_patient_list_is_filtered_by_care_team(client):
    def ids(who):
        return {p["id"] for p in client.get("/patients", headers=as_(who)).json()}

    assert ids("trabelsi") == {"fatma", "salma", "mongi", "hedi"}
    assert ids("gharsalli") == {"fatma"}
    assert ids("haddad") == {"salma"}
    roles = {p["id"]: p["my_role"] for p in client.get("/patients", headers=as_("trabelsi")).json()}
    assert roles["salma"] == "member" and roles["fatma"] == "lead"


def test_detail_has_team_targets_taper(client):
    d = client.get("/patients/fatma", headers=as_("karray")).json()
    assert d["targets"]["after_meal_high"] == 180 and d["targets"]["set_by"]["id"] == "trabelsi"
    assert d["care_team"][0]["clinician"]["id"] == "trabelsi"
    assert [t for t in d["taper"] if t["current"]][0]["dose_mg"] == 10
    assert d["bp"]["value"] == "146/88"
    assert d["taper_med"]["name"] == "Prednisone" and d["taper_med"]["prescribed_by"] == "gharsalli"


def test_seeded_alerts(client):
    by_rule = {a["rule"]: a for a in client.get("/patients/fatma/alerts", headers=as_("trabelsi")).json()}
    assert set(by_rule) == {"zone_overuse", "taper_insulin_review"}
    assert by_rule["taper_insulin_review"]["for_clinicians"] == ["trabelsi", "gharsalli"]
    assert by_rule["taper_insulin_review"]["sent_to"] == ["Dr. Trabelsi", "Dr. Gharsalli"]
    karray = {a["rule"]: a for a in client.get("/patients/fatma/alerts", headers=as_("karray")).json()}
    assert karray["taper_insulin_review"]["addressed_to_me"] is False  # visible, for information
    assert karray["zone_overuse"]["addressed_to_me"] is True
    salma = client.get("/patients/salma/alerts", headers=as_("haddad")).json()
    assert [a["rule"] for a in salma] == ["cgm_falling"]


def test_low_reading_raises_alert(client):
    r = client.post(
        "/patients/fatma/events",
        headers=as_("trabelsi"),
        json={"kind": "reading", "source": "meter", "data": {"mg_dl": 62, "context": "evening"}},
    )
    assert r.status_code == 201
    body = r.json()
    assert body["event"]["verified"] is True
    assert [a["rule"] for a in body["alerts"]] == ["low_reading"]
    summary = client.get("/patients/fatma/summary", headers=as_("trabelsi")).json()
    assert any("Low reading today: 62" in i["text"] for i in summary)


def test_self_reported_is_not_verified(client):
    r = client.post(
        "/patients/mongi/events",
        headers=as_("trabelsi"),
        json={"kind": "dose", "source": "sms", "data": {"med_id": "met", "status": "missed"}},
    )
    body = r.json()
    assert body["event"]["verified"] is False
    assert body["alerts"][0]["rule"] == "dose_missed" and body["alerts"][0]["audience"] == ["family"]


def test_injection_logs_verified_dose(client):
    r = client.post(
        "/patients/fatma/events",
        headers=as_("trabelsi"),
        json={"kind": "injection", "source": "pen_cap", "data": {"zone": "thighL"}},
    )
    assert r.status_code == 201
    grid = client.get("/patients/fatma/doses", headers=as_("trabelsi")).json()
    ins = next(row for row in grid["rows"] if row["med"]["id"] == "ins")
    assert ins["cells"][-1] == "pen"
    assert client.get("/patients/fatma/sites", headers=as_("trabelsi")).json()["thighL"] == 2


def test_bad_event_is_422(client):
    bad = {"kind": "reading", "source": "meter", "data": {}}
    assert client.post("/patients/fatma/events", headers=as_("trabelsi"), json=bad).status_code == 422
    unknown_med = {"kind": "dose", "source": "button", "data": {"med_id": "nope", "status": "taken"}}
    assert client.post("/patients/fatma/events", headers=as_("trabelsi"), json=unknown_med).status_code == 422


def test_doses_shape(client):
    g = client.get("/patients/fatma/doses", headers=as_("trabelsi")).json()
    assert g["days"] == ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"]
    row = {r["med"]["id"]: r["cells"] for r in g["rows"]}
    assert row["pred"] == ["self", "self", "family", "self", "missed", "self", "due"]  # today is logged live from her phone
    assert row["ins"][:6] == ["pen"] * 6 and row["ins"][6] == "due"


def test_targets_only_owner_edits_and_change_is_logged(client):
    body = {"fasting_low": 90, "fasting_high": 140, "after_meal_high": 180, "hypo": 70, "reason": "Taper ending"}
    assert client.put("/patients/fatma/targets", headers=as_("gharsalli"), json=body).status_code == 403
    r = client.put("/patients/fatma/targets", headers=as_("trabelsi"), json=body)
    assert r.status_code == 200 and r.json()["fasting_high"] == 140
    h = client.get("/patients/fatma/targets/history", headers=as_("karray")).json()
    assert h[0]["field"] == "fasting_high" and h[0]["old"] == 150 and h[0]["by"]["id"] == "trabelsi"
    bad = dict(body, hypo=95)
    assert client.put("/patients/fatma/targets", headers=as_("trabelsi"), json=bad).status_code == 422


def test_salma_target_history(client):
    h = client.get("/patients/salma/targets/history", headers=as_("trabelsi")).json()
    assert {c["field"] for c in h} == {"fasting_low", "fasting_high", "after_meal_high", "hypo"}
    assert all(c["by"]["id"] == "haddad" for c in h)


def test_ack_and_open_count(client):
    def count():
        rows = client.get("/patients", headers=as_("gharsalli")).json()
        return next(p for p in rows if p["id"] == "fatma")["open_alerts"]

    before = count()
    alerts = client.get("/patients/fatma/alerts", headers=as_("gharsalli")).json()
    taper = next(a for a in alerts if a["rule"] == "taper_insulin_review")
    r = client.post(f"/alerts/{taper['id']}/ack", headers=as_("gharsalli"))
    assert r.json()["acknowledged_by"]["id"] == "gharsalli"
    assert count() == before - 1
    assert client.post(f"/alerts/{taper['id']}/ack", headers=as_("haddad")).status_code == 403


def test_notes_and_handoff(client):
    notes = client.get("/patients/fatma/notes", headers=as_("trabelsi")).json()
    assert notes[0]["kind"] == "handoff" and notes[0]["to"]["id"] == "trabelsi"
    r = client.post("/patients/fatma/notes", headers=as_("trabelsi"), json={"kind": "handoff", "text": "OK", "to": "haddad"})
    assert r.status_code == 422  # haddad is not on Fatma's team
    r = client.post("/patients/fatma/notes", headers=as_("trabelsi"), json={"text": "Seen."})
    assert r.status_code == 201 and r.json()["author"]["id"] == "trabelsi"


def test_summary_names_sources(client):
    items = client.get("/patients/fatma/summary", headers=as_("trabelsi")).json()
    texts = " ".join(i["text"] for i in items)
    assert "20 mg prednisone step" in texts
    assert "Left belly used for 7 of 13 injections" in texts
    assert "Review insulin" in texts
    assert all(i["source"] for i in items)


def test_emergency_card_without_header(client):
    assert client.get("/patients/fatma/emergency-card").status_code == 404  # no guessable route
    r = client.get("/emergency-card/demo-fatma-7f3k9q")
    assert r.status_code == 200
    card = r.json()
    assert card["blood_group"] == "A+" and card["emergency_number"] == "190"
    assert card["doctor"]["id"] == "trabelsi"
    assert client.get("/emergency-card/guess").status_code == 404
