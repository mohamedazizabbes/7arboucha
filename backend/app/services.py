"""Read models and rule wiring. Routes stay thin; everything that reads the event log lives here."""

from collections import Counter
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models as m
from app import rules
from app import schemas as s
from app.config import demo_now, settings

ZONES = ("armR", "armL", "bellyR", "bellyL", "thighR", "thighL")


def day_range(days: int) -> list[date]:
    return [settings.today - timedelta(days=days - 1 - i) for i in range(days)]


def events(db: Session, patient_id: str, kind: str | None = None, days: int = 14) -> list[m.Event]:
    since = datetime.combine(settings.today - timedelta(days=days - 1), datetime.min.time())
    q = select(m.Event).where(m.Event.patient_id == patient_id, m.Event.at >= since)
    if kind:
        q = q.where(m.Event.kind == kind)
    return list(db.scalars(q.order_by(m.Event.at.desc(), m.Event.id.desc())))


# ---------- shapes ----------


def med_out(med: m.Med) -> s.Med:
    return s.Med(
        id=med.code, name=med.name, dose=med.dose, time=med.time, injection=med.injection, prescribed_by=med.prescribed_by
    )


def targets_out(p: m.Patient) -> s.Targets:
    return s.Targets(
        fasting_low=p.fasting_low,
        fasting_high=p.fasting_high,
        after_meal_high=p.after_meal_high,
        hypo=p.hypo,
        set_by=s.Clinician.model_validate(p.set_by),
        updated_at=p.targets_updated_at,
    )


def taper_out(p: m.Patient) -> list[s.TaperStep]:
    return [
        s.TaperStep(start=t.start, end=t.end, dose_mg=t.dose_mg, current=t.start <= settings.today <= t.end)
        for t in p.taper
    ]


# ---------- read models ----------


def glucose(db: Session, p: m.Patient) -> s.Glucose:
    readings = sorted(events(db, p.id, "reading"), key=lambda e: (e.at, e.id))
    by_day: dict[tuple[date, str], int] = {}
    cgm: list[int] = []
    cgm_since = demo_now() - timedelta(hours=3)
    for e in readings:
        ctx = e.data["context"]
        if ctx == "cgm":
            if e.at >= cgm_since:
                cgm.append(e.data["mg_dl"])
        else:
            by_day[(e.at.date(), ctx)] = e.data["mg_dl"]  # latest of the day wins
    days = day_range(14)
    return s.Glucose(
        fasting=[by_day[(d, "fasting")] for d in days if (d, "fasting") in by_day],
        evening=[by_day[(d, "evening")] for d in days if (d, "evening") in by_day],
        cgm=cgm or None,
    )


def sites(db: Session, p: m.Patient) -> dict[str, int]:
    c = Counter(e.data["zone"] for e in events(db, p.id, "injection"))
    return {z: c.get(z, 0) for z in ZONES}


def dose_grid(db: Session, p: m.Patient) -> s.DoseGrid:
    days = day_range(7)
    latest: dict[tuple[str, date], m.Event] = {}
    for e in reversed(events(db, p.id, "dose", days=7)):  # oldest first, so the latest overwrites
        latest[(e.data["med_id"], e.at.date())] = e
    rows = []
    for med in p.meds:
        cells: list[str] = []
        for d in days:
            e = latest.get((med.code, d))
            if e is None:
                cells.append("due")
            elif e.data["status"] == "missed":
                cells.append("missed")
            elif e.source == "pen_cap":
                cells.append("pen")
            elif e.source == "family":
                cells.append("family")
            else:
                cells.append("self")
        rows.append(s.DoseRow(med=med_out(med), cells=cells))
    return s.DoseGrid(days=[d.strftime("%a") for d in days], rows=rows)


def adherence_pct(grid: s.DoseGrid) -> int:
    cells = [c for r in grid.rows for c in r.cells if c != "due"]
    if not cells:
        return 100
    return round(100 * sum(c != "missed" for c in cells) / len(cells))


def clinician_alerts(db: Session, patient_id: str) -> list[m.Alert]:
    q = select(m.Alert).where(m.Alert.patient_id == patient_id).order_by(m.Alert.at.desc(), m.Alert.id.desc())
    return [a for a in db.scalars(q) if "clinician" in a.audience]


def alert_out(db: Session, a: m.Alert, clinician_id: str) -> s.Alert:
    names = [c.name for cid in a.for_clinicians if (c := db.get(m.Clinician, cid))]
    return s.Alert.model_validate(a).model_copy(
        update={"addressed_to_me": not a.for_clinicians or clinician_id in a.for_clinicians, "sent_to": names}
    )


def open_alerts_for(alerts: list[m.Alert], clinician_id: str) -> int:
    return sum(
        1 for a in alerts if a.acknowledged_by is None and (not a.for_clinicians or clinician_id in a.for_clinicians)
    )


def list_item(db: Session, p: m.Patient, link: m.CareTeam) -> s.PatientListItem:
    g = glucose(db, p)
    return s.PatientListItem(
        id=p.id,
        name=p.name,
        initials=p.initials,
        age=p.age,
        conditions=p.conditions,
        review=p.review,
        review_reason=p.review_reason,
        next_visit=p.next_visit,
        last_evening_glucose=g.evening[-1] if g.evening else None,
        adherence_pct=adherence_pct(dose_grid(db, p)),
        my_role=link.role,
        open_alerts=open_alerts_for(clinician_alerts(db, p.id), link.clinician_id),
    )


def detail(db: Session, p: m.Patient, link: m.CareTeam) -> s.PatientDetail:
    team = sorted(p.team, key=lambda t: (t.role != "lead", t.clinician.name))
    return s.PatientDetail(
        **list_item(db, p, link).model_dump(),
        targets=targets_out(p),
        care_team=[
            s.CareTeamMember(
                clinician=s.Clinician.model_validate(t.clinician),
                role=t.role,
                responsibility=t.responsibility,
                can_edit_targets=t.can_edit_targets,
            )
            for t in team
        ],
        meds=[med_out(x) for x in p.meds],
        taper=taper_out(p),
        taper_med=next((med_out(x) for x in p.meds if x.steroid), None) if p.taper else None,
        bp=s.BP(value=p.bp_value, when=p.bp_when) if p.bp_value else None,
    )


# ---------- rules ----------


def _has_open(db: Session, patient_id: str, rule: str) -> bool:
    q = select(m.Alert.id).where(
        m.Alert.patient_id == patient_id, m.Alert.rule == rule, m.Alert.acknowledged_by.is_(None)
    )
    return db.scalar(q.limit(1)) is not None


def _store(db: Session, p: m.Patient, draft: rules.AlertDraft | None, at: datetime) -> m.Alert | None:
    if draft is None:
        return None
    a = m.Alert(
        patient_id=p.id,
        at=at,
        level=draft.level,
        rule=draft.rule,
        title=draft.title,
        text=draft.text,
        audience=draft.audience,
        for_clinicians=draft.for_clinicians,
    )
    db.add(a)
    db.flush()
    return a


def _lead(p: m.Patient) -> str | None:
    return next((t.clinician_id for t in p.team if t.role == "lead"), None)


def taper_draft(p: m.Patient) -> rules.AlertDraft | None:
    steroid = next((x for x in p.meds if x.steroid), None)
    insulin = next((x for x in p.meds if x.injection), None)
    if not (steroid and insulin and p.taper):
        return None
    notify = [c for c in dict.fromkeys([_lead(p), steroid.prescribed_by]) if c]
    return rules.taper_insulin_review(
        [rules.Step(t.start, t.end, t.dose_mg) for t in p.taper],
        settings.today,
        insulin.name,
        insulin.dose,
        insulin.dose_changed_on,
        steroid.name,
        notify,
    )


def run_patient_rules(db: Session, p: m.Patient, at: datetime) -> list[m.Alert]:
    """Rules that look at the whole record rather than one event."""
    out = []
    checks = {
        "zone_overuse": lambda: rules.zone_overuse(sites(db, p)),
        "taper_insulin_review": lambda: taper_draft(p),
        "cgm_falling": lambda: rules.cgm_falling(glucose(db, p).cgm or [], p.hypo),
    }
    for rule, check in checks.items():
        if not _has_open(db, p.id, rule):
            a = _store(db, p, check(), at)
            if a:
                out.append(a)
    return out


def record_event(db: Session, p: m.Patient, body: s.EventIn) -> tuple[m.Event, list[m.Alert]]:
    at = body.at or demo_now()
    e = m.Event(
        patient_id=p.id,
        at=at,
        kind=body.kind,
        source=body.source,
        verified=body.source in s.SENSOR_SOURCES,
        data=body.data,
    )
    db.add(e)
    db.flush()
    raised: list[m.Alert | None] = []

    if body.kind == "reading":
        is_cgm = body.data["context"] == "cgm"
        if not (is_cgm and _has_open(db, p.id, "low_reading")):
            raised.append(_store(db, p, rules.low_reading(body.data["mg_dl"], p.hypo, p.set_by.name), at))
    elif body.kind == "dose" and body.data["status"] == "missed":
        med = next((x for x in p.meds if x.code == body.data["med_id"]), None)
        if med:
            raised.append(_store(db, p, rules.dose_missed(med.name, med.time, med.injection), at))
    elif body.kind == "injection" and body.source == "pen_cap":
        # The pen cap saw the injection, so the insulin dose is logged as taken and verified.
        med_id = body.data.get("med_id") or next((x.code for x in p.meds if x.injection), None)
        if med_id:
            db.add(
                m.Event(
                    patient_id=p.id,
                    at=at,
                    kind="dose",
                    source="pen_cap",
                    verified=True,
                    data={"med_id": med_id, "status": "taken"},
                )
            )
            db.flush()

    if body.kind in ("reading", "injection"):
        raised.extend(run_patient_rules(db, p, at))
    db.commit()
    return e, [a for a in raised if a is not None]


# ---------- summary ----------


def summary(db: Session, p: m.Patient) -> list[s.SummaryItem]:
    items: list[s.SummaryItem] = []
    add = lambda text, source: items.append(s.SummaryItem(text=text, source=source))  # noqa: E731
    g = glucose(db, p)

    if g.cgm:
        t = rules.cgm_trend(g.cgm, p.hypo)
        if t and rules.cgm_falling(g.cgm, p.hypo):
            add(
                f"CGM falling {abs(t.rate):.1f} mg/dL per minute, now {t.now}. "
                f"Under {p.hypo} in about {t.minutes_to_hypo} min at this rate.",
                "CGM (simulated), trend rule",
            )

    today_low = [
        e for e in events(db, p.id, "reading", days=1) if e.data["mg_dl"] < p.hypo
    ]
    if today_low:
        e = today_low[0]
        add(
            f"Low reading today: {e.data['mg_dl']} mg/dL at {e.at:%H:%M}, under the {p.hypo} limit. Alert raised for patient and family.",
            "Glucose log, alert rule",
        )

    high = sum(v > p.after_meal_high for v in g.evening)
    if high:
        text = f"Evening glucose above {p.after_meal_high} on {high} of {len(g.evening)} days."
        source = "Glucose log"
        steroid = next((x for x in p.meds if x.steroid), None)
        if p.taper and steroid:
            days = day_range(14)[-len(g.evening):]
            peak_day = days[g.evening.index(max(g.evening))]
            step = next((t for t in p.taper if t.start <= peak_day <= t.end), None)
            if step:
                text = text[:-1] + f", highest on {peak_day:%d %b} during the {step.dose_mg:g} mg {steroid.name.lower()} step."
                source = "Glucose log, taper plan"
        add(text, source)

    fast_high = sum(v > p.fasting_high for v in g.fasting)
    if fast_high:
        add(f"Fasting glucose above {p.fasting_high} on {fast_high} of {len(g.fasting)} days.", "Glucose log")

    grid = dose_grid(db, p)
    cells = [c for r in grid.rows for c in r.cells]
    missed = cells.count("missed")
    if missed:
        add(f"{missed} missed doses in 7 days.", "Dose log")
    pen, own, fam = cells.count("pen"), cells.count("self"), cells.count("family")
    if pen + own + fam:
        add(
            f"{pen + own + fam} doses taken: {pen} verified by pen cap, {own} self-reported, {fam} confirmed by family.",
            "Dose log",
        )

    zone = rules.zone_overuse(sites(db, p))
    if zone:
        add(f"{zone.title}. Consider examining that zone.", "Pen cap and site log (simulated)")

    if taper := taper_draft(p):
        add(taper.text, "Taper plan, dose log")

    meals = events(db, p.id, "meal", days=1)
    if meals:
        d = meals[0].data
        add(
            f"Meal photo at {meals[0].at:%H:%M}: about {d['carbs_g']} g carbs and {d['sodium_mg']} mg sodium, portion confirmed by the patient.",
            "Meal log (simulated)",
        )

    for q in events(db, p.id, "question", days=7)[:1]:
        add(f'Asked on {q.at:%a}: "{q.data["text"]}" Answered with {q.data["answered_with"]}.', "Question log (voice simulated)")

    if "pregnan" in p.conditions.lower():
        add(
            f"Pregnancy targets: fasting under {p.fasting_high}, 1 hour after meals under {p.after_meal_high} mg/dL, "
            f"set by {p.set_by.name}.",
            "Care plan",
        )

    if not items:
        add("No changes since the last visit.", "All logs")
    return items
