"""Tables. Every patient fact is an append-only Event; alerts, notes and target changes keep who and when."""

from datetime import date, datetime

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Clinician(Base):
    __tablename__ = "clinicians"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    specialty: Mapped[str] = mapped_column(String(80))
    phone: Mapped[str] = mapped_column(String(40))


class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    initials: Mapped[str] = mapped_column(String(4))
    age: Mapped[int] = mapped_column(Integer)
    conditions: Mapped[str] = mapped_column(String(200))
    review: Mapped[str] = mapped_column(String(10))  # review | watch | stable
    review_reason: Mapped[str] = mapped_column(String(80))
    # Paired with the patient's phone and her family's phone. Demo only: a real app would pair each device.
    app_token: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    next_visit: Mapped[str] = mapped_column(String(40))
    # glucose targets in mg/dL, owned by one clinician
    fasting_low: Mapped[int] = mapped_column(Integer)
    fasting_high: Mapped[int] = mapped_column(Integer)
    after_meal_high: Mapped[int] = mapped_column(Integer)
    hypo: Mapped[int] = mapped_column(Integer)
    targets_set_by: Mapped[str] = mapped_column(ForeignKey("clinicians.id"))
    targets_updated_at: Mapped[datetime] = mapped_column(DateTime)
    bp_value: Mapped[str | None] = mapped_column(String(20), nullable=True)
    bp_when: Mapped[str | None] = mapped_column(String(60), nullable=True)

    set_by: Mapped[Clinician] = relationship()
    team: Mapped[list["CareTeam"]] = relationship(back_populates="patient", cascade="all, delete-orphan")
    meds: Mapped[list["Med"]] = relationship(back_populates="patient", cascade="all, delete-orphan", order_by="Med.id")
    taper: Mapped[list["TaperStep"]] = relationship(cascade="all, delete-orphan", order_by="TaperStep.start")


class CareTeam(Base):
    __tablename__ = "care_team"
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), primary_key=True)
    clinician_id: Mapped[str] = mapped_column(ForeignKey("clinicians.id"), primary_key=True)
    role: Mapped[str] = mapped_column(String(10))  # lead | member
    responsibility: Mapped[str] = mapped_column(String(120))
    can_edit_targets: Mapped[bool] = mapped_column(Boolean, default=False)

    patient: Mapped[Patient] = relationship(back_populates="team")
    clinician: Mapped[Clinician] = relationship()


class Med(Base):
    __tablename__ = "meds"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"))
    code: Mapped[str] = mapped_column(String(40))  # stable id the frontend uses, unique per patient
    name: Mapped[str] = mapped_column(String(80))
    dose: Mapped[str] = mapped_column(String(40))
    time: Mapped[str] = mapped_column(String(10))
    injection: Mapped[bool] = mapped_column(Boolean, default=False)
    steroid: Mapped[bool] = mapped_column(Boolean, default=False)
    prescribed_by: Mapped[str] = mapped_column(ForeignKey("clinicians.id"))
    dose_changed_on: Mapped[date | None] = mapped_column(Date, nullable=True)

    patient: Mapped[Patient] = relationship(back_populates="meds")


class TaperStep(Base):
    __tablename__ = "taper_steps"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"))
    start: Mapped[date] = mapped_column(Date)
    end: Mapped[date] = mapped_column(Date)
    dose_mg: Mapped[float] = mapped_column()


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime, index=True)
    kind: Mapped[str] = mapped_column(String(20))  # dose | injection | reading | meal | question
    source: Mapped[str] = mapped_column(String(20))
    verified: Mapped[bool] = mapped_column(Boolean)
    data: Mapped[dict] = mapped_column(JSON)


class Alert(Base):
    __tablename__ = "alerts"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime)
    level: Mapped[str] = mapped_column(String(10))
    rule: Mapped[str] = mapped_column(String(40))
    title: Mapped[str] = mapped_column(String(120))
    text: Mapped[str] = mapped_column(Text)
    audience: Mapped[list] = mapped_column(JSON)
    for_clinicians: Mapped[list] = mapped_column(JSON, default=list)
    acknowledged_by: Mapped[str | None] = mapped_column(ForeignKey("clinicians.id"), nullable=True)

    ack_clinician: Mapped[Clinician | None] = relationship()


class Note(Base):
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime)
    author_id: Mapped[str] = mapped_column(ForeignKey("clinicians.id"))
    kind: Mapped[str] = mapped_column(String(10))  # note | handoff
    to_id: Mapped[str | None] = mapped_column(ForeignKey("clinicians.id"), nullable=True)
    text: Mapped[str] = mapped_column(Text)

    author: Mapped[Clinician] = relationship(foreign_keys=[author_id])
    to: Mapped[Clinician | None] = relationship(foreign_keys=[to_id])


class TargetChange(Base):
    __tablename__ = "target_changes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime)
    by_id: Mapped[str] = mapped_column(ForeignKey("clinicians.id"))
    field: Mapped[str] = mapped_column(String(20))
    old: Mapped[int] = mapped_column(Integer)
    new: Mapped[int] = mapped_column(Integer)
    reason: Mapped[str] = mapped_column(Text)

    by: Mapped[Clinician] = relationship()


class EmergencyCard(Base):
    """Only what the patient approved for family and emergency services (Law 2004-63: share the minimum)."""

    __tablename__ = "emergency_cards"
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), primary_key=True)
    blood_group: Mapped[str] = mapped_column(String(5))
    allergies: Mapped[str] = mapped_column(String(120))
    warnings: Mapped[list] = mapped_column(JSON)
    contact_name: Mapped[str] = mapped_column(String(80))
    contact_phone: Mapped[str] = mapped_column(String(40))
    approved_on: Mapped[date] = mapped_column(Date)
    # The patient shares this link; without it the card cannot be read.
    share_token: Mapped[str] = mapped_column(String(64), unique=True)
