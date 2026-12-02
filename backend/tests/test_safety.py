from tests.conftest import as_


def post(client, pid, body):
    return client.post(f"/patients/{pid}/events", headers=as_("trabelsi"), json=body).json()


def test_cgm_under_hypo_raises_low_alert_once(client):
    reading = {"kind": "reading", "source": "cgm", "data": {"mg_dl": 58, "context": "cgm"}}
    first = post(client, "salma", reading)
    assert "low_reading" in [a["rule"] for a in first["alerts"]]
    second = post(client, "salma", reading)
    assert "low_reading" not in [a["rule"] for a in second["alerts"]]


def test_missed_insulin_reaches_clinician(client):
    r = post(client, "fatma", {"kind": "dose", "source": "button", "data": {"med_id": "ins", "status": "missed"}})
    assert r["alerts"][0]["audience"] == ["family", "clinician"]
    r = post(client, "fatma", {"kind": "dose", "source": "button", "data": {"med_id": "met-pm", "status": "missed"}})
    assert r["alerts"][0]["audience"] == ["family"]


def test_no_delivery_claim_and_no_dose_in_summary(client):
    post(client, "fatma", {"kind": "reading", "source": "meter", "data": {"mg_dl": 61, "context": "evening"}})
    text = " ".join(i["text"] for i in client.get("/patients/fatma/summary", headers=as_("trabelsi")).json())
    assert "alerted" not in text
    assert "increase" not in text.lower() and "reduce insulin" not in text.lower()
