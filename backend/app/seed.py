"""Fictional demo data. Mirrors frontend/src/data/mock.ts so the portal and the offline mock tell the same story.

No real patient records. Run directly with `uv run python -m app.seed`.
"""

import math
from datetime import date, datetime, time, timedelta

from sqlalchemy.orm import Session

from app import models as m
from app import services
from app.config import demo_now, settings
from app.database import Base, SessionLocal, engine

TODAY = settings.today


def at(day_offset: int, hhmm: str) -> datetime:
    h, mi = (int(x) for x in hhmm.split(":")) if ":" in hhmm else (8, 0)
    return datetime.combine(TODAY + timedelta(days=day_offset), time(h, mi))


CLINICIANS = [
    ("trabelsi", "Dr. Trabelsi", "Endocrinologist", "+216 71 000 000"),
    ("gharsalli", "Dr. Gharsalli", "Rheumatologist", "+216 71 000 001"),
    ("haddad", "Dr. Haddad", "Obstetrician", "+216 71 000 002"),
    ("karray", "Dr. Karray", "Family doctor", "+216 71 000 003"),
]

# (patient, clinician, role, responsibility, can_edit_targets)
TEAMS = [
    ("fatma", "trabelsi", "lead", "Insulin and glucose targets", True),
    ("fatma", "gharsalli", "member", "Prednisone taper", False),
    ("fatma", "karray", "member", "Blood pressure and general care", False),
    ("salma", "haddad", "lead", "Pregnancy and glucose targets", True),
    ("salma", "trabelsi", "member", "Insulin plan", False),
    ("mongi", "trabelsi", "lead", "Diabetes treatment and targets", True),
    ("mongi", "karray", "member", "Cholesterol and general care", False),
    ("hedi", "trabelsi", "lead", "Diabetes treatment and targets", True),
    ("hedi", "karray", "member", "Arthritis treatment and general care", False),
]

PATIENTS = [
    dict(
        id="fatma", name="Fatma Ben Salah", initials="FB", age=68,
        conditions="Type 2 diabetes on insulin, hypertension, polymyalgia on prednisone taper",
        review="review", review_reason="Evening glucose high", next_visit="Fri 11 Dec",
        app_token="demo-fatma-app",
        targets=(90, 150, 180, 70), set_by="trabelsi",
        bp=("146/88", "Tue 08:10, home monitor"),
        meds=[
            # code, name, dose, time, injection, steroid, prescribed_by, dose_changed_on
            ("met-am", "Metformin", "1000 mg", "08:00", False, False, "trabelsi", None),
            ("pred", "Prednisone", "10 mg", "08:00", False, True, "gharsalli", date(2026, 12, 9)),
            ("met-pm", "Metformin", "1000 mg", "20:00", False, False, "trabelsi", None),
            ("ins", "Insulin glargine", "18 units", "21:00", True, False, "trabelsi", date(2026, 10, 14)),
        ],
        history={
            "met-am": ["ok", "ok", "family", "ok", "ok", "ok"],
            "pred": ["ok", "ok", "family", "ok", "missed", "ok"],
            "met-pm": ["ok", "missed", "ok", "ok", "missed", "ok"],
            "ins": ["ok", "ok", "ok", "ok", "ok", "ok"],
        },
        fasting=[132, 128, 141, 150, 168, 182, 176, 171, 158, 149, 145, 139, 152, 147],
        evening=[176, 169, 184, 201, 226, 241, 232, 219, 204, 190, 186, 181, 198, 194],
        # one glargine injection a night for the last 13 nights; today's is still due
        sites={"armR": 1, "armL": 0, "bellyR": 2, "bellyL": 7, "thighR": 2, "thighL": 1},
        last_site="bellyL",
        injection_slots=[(d, "21:00") for d in range(-13, 0)],
        taper=[
            (date(2026, 11, 30), date(2026, 12, 4), 20),
            (date(2026, 12, 5), date(2026, 12, 8), 15),
            (date(2026, 12, 9), date(2026, 12, 15), 10),
            (date(2026, 12, 16), date(2026, 12, 22), 5),
        ],
    ),
    dict(
        id="salma", name="Salma Gharbi", initials="SG", age=34,
        conditions="Type 1 diabetes, pregnant (24 weeks)",
        review="watch", review_reason="Pregnancy targets", next_visit="Wed 9 Dec",
        targets=(63, 95, 140, 63), set_by="haddad",
        meds=[
            ("ins-am", "Insulin aspart", "per plan", "08:00", True, False, "trabelsi", None),
            ("folic", "Folic acid", "5 mg", "08:00", False, False, "haddad", None),
            ("ins-pm", "Insulin detemir", "12 units", "22:00", True, False, "trabelsi", None),
        ],
        history={
            "ins-am": ["ok"] * 6,
            "folic": ["ok", "ok", "ok", "missed", "ok", "ok"],
            "ins-pm": ["ok"] * 6,
        },
        fasting=[92, 96, 101, 94, 98, 103, 99, 95, 97, 104, 100, 96, 98, 101],
        evening=[128, 134, 141, 125, 139, 146, 137, 131, 142, 149, 138, 133, 140, 144],
        sites={"armR": 2, "armL": 3, "bellyR": 3, "bellyL": 3, "thighR": 2, "thighL": 2},
        last_site="armL",
        injection_slots=[(d, t) for d in range(-7, 0) for t in ("08:00", "22:00")] + [(0, "08:00")],
        cgm=True,
    ),
    dict(
        id="mongi", name="Mongi Jlassi", initials="MJ", age=61,
        conditions="Type 2 diabetes, high cholesterol",
        review="review", review_reason="Missed doses", next_visit="Today",
        targets=(80, 130, 180, 70), set_by="trabelsi",
        meds=[
            ("met", "Metformin", "850 mg", "08:00", False, False, "trabelsi", None),
            ("gli", "Gliclazide", "60 mg", "08:00", False, False, "trabelsi", None),
            ("ator", "Atorvastatin", "20 mg", "21:00", False, False, "karray", None),
        ],
        history={
            "met": ["ok", "missed", "missed", "ok", "ok", "missed"],
            "gli": ["ok", "missed", "ok", "ok", "missed", "missed"],
            "ator": ["missed", "ok", "missed", "ok", "missed", "ok"],
        },
        fasting=[151, 162, 170, 158, 149, 166, 174, 169, 160, 171, 178, 165, 172, 176],
        evening=[190, 201, 214, 196, 188, 209, 222, 215, 199, 211, 226, 207, 218, 224],
    ),
    dict(
        id="hedi", name="Hédi Mansour", initials="HM", age=72,
        conditions="Type 2 diabetes, rheumatoid arthritis",
        review="stable", review_reason="On track", next_visit="Mon 14 Dec",
        targets=(80, 130, 180, 70), set_by="trabelsi",
        meds=[
            ("met", "Metformin", "500 mg", "08:00", False, False, "trabelsi", None),
            ("mtx", "Methotrexate", "15 mg weekly", "Sun", False, False, "karray", None),
        ],
        history={
            "met": ["ok"] * 6,
            "mtx": ["due", "due", "due", "ok", "due", "due"],
        },
        fasting=[118, 121, 115, 119, 124, 117, 120, 116, 122, 118, 114, 119, 121, 117],
        evening=[148, 152, 145, 151, 158, 147, 150, 146, 155, 149, 144, 151, 153, 148],
    ),
]


def cgm_trace() -> list[int]:
    """Steady after lunch, then falling about 1.5 mg/dL per minute over the last 20 minutes (simulated)."""
    r = lambda x: math.floor(x + 0.5)  # noqa: E731  (same rounding as the frontend's Math.round)
    return [r(118 + 6 * math.sin(i / 5) - i * 0.2) if i < 33 else r(112 - (i - 32) * 7.5) for i in range(37)]


def ev(pid: str, when: datetime, kind: str, source: str, data: dict) -> m.Event:
    return m.Event(patient_id=pid, at=when, kind=kind, source=source, verified=source in ("pen_cap", "meter", "cgm"), data=data)


def seed(db: Session) -> None:
    for cid, name, spec, phone in CLINICIANS:
        db.add(m.Clinician(id=cid, name=name, specialty=spec, phone=phone))
    db.flush()

    for p in PATIENTS:
        lo, hi, after, hypo = p["targets"]
        pt = m.Patient(
            id=p["id"], name=p["name"], initials=p["initials"], age=p["age"], conditions=p["conditions"],
            review=p["review"], review_reason=p["review_reason"], next_visit=p["next_visit"],
            app_token=p.get("app_token"),
            fasting_low=lo, fasting_high=hi, after_meal_high=after, hypo=hypo,
            targets_set_by=p["set_by"], targets_updated_at=datetime(2026, 11, 20, 10, 0),
            bp_value=p.get("bp", (None, None))[0], bp_when=p.get("bp", (None, None))[1],
        )
        db.add(pt)
        for code, name, dose, t, inj, ster, by, changed in p["meds"]:
            pt.meds.append(m.Med(code=code, name=name, dose=dose, time=t, injection=inj, steroid=ster,
                                 prescribed_by=by, dose_changed_on=changed))
        for start, end, mg in p.get("taper", []):
            pt.taper.append(m.TaperStep(start=start, end=end, dose_mg=mg))

        # glucose: meter readings, 14 days ending today
        for i, (f, e) in enumerate(zip(p["fasting"], p["evening"])):
            d = i - 13
            db.add(ev(pt.id, at(d, "07:30"), "reading", "meter", {"mg_dl": f, "context": "fasting"}))
            db.add(ev(pt.id, at(d, "19:30"), "reading", "meter", {"mg_dl": e, "context": "evening"}))

        # doses: the six days before today from the history, today up to the demo clock
        meds_by_code = {x[0]: x for x in p["meds"]}
        for code, statuses in p["history"].items():
            inj, t = meds_by_code[code][4], meds_by_code[code][3]
            for i, st in enumerate(statuses):
                when = at(i - 6, t)
                if st == "ok":
                    db.add(ev(pt.id, when, "dose", "pen_cap" if inj else "button", {"med_id": code, "status": "taken"}))
                elif st == "family":
                    db.add(ev(pt.id, when, "dose", "family", {"med_id": code, "status": "taken"}))
                elif st == "missed":
                    db.add(ev(pt.id, when, "dose", "button", {"med_id": code, "status": "missed"}))
            # Fatma's day is played live from her phone in the demo, so none of today's doses are pre-logged.
            if ":" in t and at(0, t) <= demo_now() and "app_token" not in p:
                db.add(ev(pt.id, at(0, t), "dose", "pen_cap" if inj else "button", {"med_id": code, "status": "taken"}))

        # injection sites, recorded by the pen cap; the last one is the patient's last site
        if "sites" in p:
            seq = [z for z, n in p["sites"].items() for _ in range(n)]
            seq.remove(p["last_site"])
            seq.append(p["last_site"])
            for zone, (d, t) in zip(seq, p["injection_slots"], strict=True):
                db.add(ev(pt.id, at(d, t), "injection", "pen_cap", {"zone": zone}))

        if p.get("cgm"):
            start = demo_now() - timedelta(minutes=5 * 36)
            for i, v in enumerate(cgm_trace()):
                db.add(ev(pt.id, start + timedelta(minutes=5 * i), "reading", "cgm", {"mg_dl": v, "context": "cgm"}))

    for pid, cid, role, resp, edit in TEAMS:
        db.add(m.CareTeam(patient_id=pid, clinician_id=cid, role=role, responsibility=resp, can_edit_targets=edit))

    # Salma's targets were tightened for pregnancy by her obstetrician
    for field, old, new in [("fasting_low", 80, 63), ("fasting_high", 130, 95), ("after_meal_high", 180, 140), ("hypo", 70, 63)]:
        db.add(m.TargetChange(patient_id="salma", at=datetime(2026, 11, 20, 10, 0), by_id="haddad",
                              field=field, old=old, new=new, reason="Pregnancy, 24 weeks"))

    db.add(ev("fatma", at(0, "12:10"), "question", "voice",
              {"text": "Should I raise my insulin?", "answered_with": "her care plan and no dose"}))

    db.add_all([
        m.Note(patient_id="fatma", at=at(0, "09:15"), author_id="gharsalli", kind="handoff", to_id="trabelsi",
               text="Prednisone down to 10 mg from today (Dec 9). Next step 5 mg on Dec 16."),
        m.Note(patient_id="fatma", at=at(-1, "11:40"), author_id="karray", kind="note", to_id=None,
               text="Home blood pressure 146/88 on Tuesday morning. I will recheck it at Friday's visit."),
        m.Note(patient_id="salma", at=datetime(2026, 11, 20, 10, 5), author_id="haddad", kind="handoff", to_id="trabelsi",
               text="Targets tightened for pregnancy (24 weeks): fasting under 95, 1 hour after meals under 140."),
    ])

    db.add(m.EmergencyCard(
        patient_id="fatma", blood_group="A+", allergies="Penicillin",
        warnings=["Takes insulin: check blood sugar if confused or drowsy.",
                  "Takes prednisone daily: do not stop it suddenly."],
        contact_name="Nour, daughter", contact_phone="+216 20 000 000", approved_on=TODAY,
        share_token="demo-fatma-7f3k9q",
    ))
    db.commit()
    db.expire_all()  # reload relationships (care teams were added by id)

    for pt in db.query(m.Patient).all():
        services.run_patient_rules(db, pt, demo_now())
    db.commit()


def reset(eng=engine, session_factory=SessionLocal) -> None:
    Base.metadata.drop_all(eng)
    Base.metadata.create_all(eng)
    with session_factory() as db:
        seed(db)


if __name__ == "__main__":
    reset()
    print("Seeded fictional demo data.")
