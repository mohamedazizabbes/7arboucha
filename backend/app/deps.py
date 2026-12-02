"""Who is calling and what they may see. Demo auth: the X-Clinician-Id header, no passwords."""

from typing import Annotated

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app import models as m
from app.database import get_db

DB = Annotated[Session, Depends(get_db)]


def current_clinician(db: DB, x_clinician_id: Annotated[str | None, Header()] = None) -> m.Clinician:
    if not x_clinician_id:
        raise HTTPException(401, "Send the X-Clinician-Id header")
    c = db.get(m.Clinician, x_clinician_id)
    if c is None:
        raise HTTPException(401, "Unknown clinician")
    return c


Me = Annotated[m.Clinician, Depends(current_clinician)]


def get_patient(db: Session, patient_id: str) -> m.Patient:
    p = db.get(m.Patient, patient_id)
    if p is None:
        raise HTTPException(404, "Patient not found")
    return p


def membership(patient_id: str, db: DB, me: Me) -> tuple[m.Patient, m.CareTeam]:
    p = get_patient(db, patient_id)
    link = db.get(m.CareTeam, (patient_id, me.id))
    if link is None:
        raise HTTPException(403, "You are not in this patient's care team")
    return p, link


Member = Annotated[tuple[m.Patient, m.CareTeam], Depends(membership)]
