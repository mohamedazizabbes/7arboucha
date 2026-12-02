"""Endpoints from docs/api.md. Thin: checks access, calls services, returns schemas."""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select

from app import models as m
from app import schemas as s
from app import services
from app.config import demo_now, settings
from app.deps import DB, Me, Member, get_patient

router = APIRouter()


@router.get("/health", response_model=s.Health)
def health() -> s.Health:
    return s.Health(status="ok", today=settings.today)


@router.get("/clinicians", response_model=list[s.Clinician])
def clinicians(db: DB):
    return db.scalars(select(m.Clinician).order_by(m.Clinician.name)).all()


@router.get("/patients", response_model=list[s.PatientListItem])
def patients(db: DB, me: Me):
    links = db.scalars(select(m.CareTeam).where(m.CareTeam.clinician_id == me.id)).all()
    order = {"review": 0, "watch": 1, "stable": 2}
    items = [services.list_item(db, link.patient, link) for link in links]
    return sorted(items, key=lambda x: (order[x.review], x.name))


@router.get("/patients/{patient_id}", response_model=s.PatientDetail)
def patient(db: DB, member: Member):
    return services.detail(db, *member)


@router.get("/patients/{patient_id}/glucose", response_model=s.Glucose)
def glucose(db: DB, member: Member):
    return services.glucose(db, member[0])


@router.get("/patients/{patient_id}/doses", response_model=s.DoseGrid)
def doses(db: DB, member: Member):
    return services.dose_grid(db, member[0])


@router.get("/patients/{patient_id}/sites", response_model=dict[s.ZoneId, int])
def sites(db: DB, member: Member):
    return services.sites(db, member[0])


@router.get("/patients/{patient_id}/events", response_model=list[s.Event])
def events(
    db: DB,
    member: Member,
    kind: s.EventKind | None = None,
    days: Annotated[int, Query(ge=1, le=90)] = 14,
):
    return services.events(db, member[0].id, kind, days)


@router.post("/patients/{patient_id}/events", response_model=s.EventResult, status_code=201)
def add_event(body: s.EventIn, db: DB, member: Member):
    p = member[0]
    if body.kind == "dose" and body.data["med_id"] not in {x.code for x in p.meds}:
        raise HTTPException(422, "Unknown med_id for this patient")
    event, alerts = services.record_event(db, p, body)
    return s.EventResult(event=event, alerts=alerts)


@router.get("/patients/{patient_id}/alerts", response_model=list[s.Alert])
def alerts(db: DB, member: Member):
    """Every clinician-facing alert for this patient, so the whole team sees the same list.
    `addressed_to_me` marks the ones sent to the caller; open_alerts counts only those."""
    p, link = member
    return [services.alert_out(db, a, link.clinician_id) for a in services.clinician_alerts(db, p.id)]


@router.post("/alerts/{alert_id}/ack", response_model=s.Alert)
def ack(alert_id: int, db: DB, me: Me):
    a = db.get(m.Alert, alert_id)
    if a is None:
        raise HTTPException(404, "Alert not found")
    if db.get(m.CareTeam, (a.patient_id, me.id)) is None:
        raise HTTPException(403, "You are not in this patient's care team")
    if a.acknowledged_by is None:
        a.acknowledged_by = me.id
        db.commit()
        db.refresh(a)
    return services.alert_out(db, a, me.id)


@router.get("/patients/{patient_id}/summary", response_model=list[s.SummaryItem])
def summary(db: DB, member: Member):
    return services.summary(db, member[0])


@router.get("/patients/{patient_id}/notes", response_model=list[s.Note])
def notes(db: DB, member: Member):
    q = select(m.Note).where(m.Note.patient_id == member[0].id).order_by(m.Note.at.desc(), m.Note.id.desc())
    return db.scalars(q).all()


@router.post("/patients/{patient_id}/notes", response_model=s.Note, status_code=201)
def add_note(body: s.NoteIn, db: DB, member: Member, me: Me):
    p = member[0]
    if body.to is not None and db.get(m.CareTeam, (p.id, body.to)) is None:
        raise HTTPException(422, "The recipient is not in this care team")
    if body.kind == "handoff" and body.to is None:
        raise HTTPException(422, "A handoff needs a recipient")
    n = m.Note(patient_id=p.id, at=demo_now(), author_id=me.id, kind=body.kind, to_id=body.to, text=body.text)
    db.add(n)
    db.commit()
    db.refresh(n)
    return n


@router.put("/patients/{patient_id}/targets", response_model=s.Targets)
def set_targets(body: s.TargetsIn, db: DB, member: Member, me: Me):
    p, link = member
    if not link.can_edit_targets:
        raise HTTPException(403, "Only the clinician who owns this patient's targets can change them")
    now = demo_now()
    for field in ("fasting_low", "fasting_high", "after_meal_high", "hypo"):
        old, new = getattr(p, field), getattr(body, field)
        if old != new:
            db.add(m.TargetChange(patient_id=p.id, at=now, by_id=me.id, field=field, old=old, new=new, reason=body.reason))
            setattr(p, field, new)
    p.targets_set_by = me.id
    p.targets_updated_at = now
    db.commit()
    db.refresh(p)
    return services.targets_out(p)


@router.get("/patients/{patient_id}/targets/history", response_model=list[s.TargetChange])
def target_history(db: DB, member: Member):
    q = (
        select(m.TargetChange)
        .where(m.TargetChange.patient_id == member[0].id)
        .order_by(m.TargetChange.at.desc(), m.TargetChange.id.desc())
    )
    return db.scalars(q).all()


PHONE_SOURCES = {"button", "sms", "family", "pen_cap", "meter", "photo", "voice"}


def app_patient(db, token: str) -> m.Patient:
    p = db.scalar(select(m.Patient).where(m.Patient.app_token == token))
    if p is None:
        raise HTTPException(404, "Unknown app link")
    return p


@router.post("/app/{token}/events", response_model=s.EventResult, status_code=201)
def app_event(token: str, body: s.EventIn, db: DB):
    """The patient's and the family's phones log here. CGM streams are not accepted from a phone."""
    p = app_patient(db, token)
    if body.source not in PHONE_SOURCES:
        raise HTTPException(422, "This source cannot post from the phone app")
    if body.kind == "dose" and body.data["med_id"] not in {x.code for x in p.meds}:
        raise HTTPException(422, "Unknown med_id for this patient")
    event, alerts = services.record_event(db, p, body)
    return s.EventResult(event=event, alerts=alerts)


@router.get("/app/{token}/alerts", response_model=list[s.Alert])
def app_alerts(token: str, db: DB, audience: s.Audience = "family"):
    """Alerts the rules raised for this audience, newest first. Clinician-only alerts are never shown here."""
    if audience == "clinician":
        raise HTTPException(403, "Clinicians use the portal")
    p = app_patient(db, token)
    q = select(m.Alert).where(m.Alert.patient_id == p.id).order_by(m.Alert.at.desc(), m.Alert.id.desc())
    return [a for a in db.scalars(q) if audience in a.audience][:20]


@router.get("/emergency-card/{token}", response_model=s.EmergencyCard)
def emergency_card(token: str, db: DB):
    """No clinician header: the patient shares this link with family and emergency services.
    It holds only the fields she approved (Law 2004-63: share the minimum)."""
    card = db.scalar(select(m.EmergencyCard).where(m.EmergencyCard.share_token == token))
    if card is None:
        raise HTTPException(404, "No emergency card for this link")
    p = get_patient(db, card.patient_id)
    lead = next((t.clinician for t in p.team if t.role == "lead"), p.set_by)
    return s.EmergencyCard(
        name=p.name,
        age=p.age,
        conditions=p.conditions,
        blood_group=card.blood_group,
        allergies=card.allergies,
        warnings=card.warnings,
        meds=[f"{x.name} {x.dose}, {x.time}" for x in p.meds],
        doctor=s.Clinician.model_validate(lead),
        contact_name=card.contact_name,
        contact_phone=card.contact_phone,
        approved_on=card.approved_on,
    )
