"""Response and request shapes. Mirrors docs/api.md one to one."""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Role = Literal["lead", "member"]
Review = Literal["review", "watch", "stable"]
EventKind = Literal["dose", "injection", "reading", "meal", "question"]
Source = Literal["pen_cap", "meter", "cgm", "button", "sms", "family", "photo", "voice"]
ZoneId = Literal["armR", "armL", "bellyR", "bellyL", "thighR", "thighL"]
Audience = Literal["patient", "family", "clinician"]
Cell = Literal["pen", "self", "family", "missed", "due"]

SENSOR_SOURCES = {"pen_cap", "meter", "cgm"}


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Clinician(ORM):
    id: str
    name: str
    specialty: str
    phone: str


class CareTeamMember(BaseModel):
    clinician: Clinician
    role: Role
    responsibility: str
    can_edit_targets: bool


class Targets(BaseModel):
    fasting_low: int
    fasting_high: int
    after_meal_high: int
    hypo: int
    set_by: Clinician
    updated_at: datetime


class TargetsIn(BaseModel):
    fasting_low: int = Field(ge=40, le=200)
    fasting_high: int = Field(ge=60, le=250)
    after_meal_high: int = Field(ge=80, le=300)
    hypo: int = Field(ge=40, le=100)
    reason: str = Field(min_length=3, max_length=500)

    @model_validator(mode="after")
    def ordered(self) -> "TargetsIn":
        if not (self.hypo <= self.fasting_low < self.fasting_high <= self.after_meal_high):
            raise ValueError("Targets must satisfy hypo ≤ fasting_low < fasting_high ≤ after_meal_high")
        return self


class TargetChange(ORM):
    at: datetime
    by: Clinician
    field: str
    old: int
    new: int
    reason: str


class Med(BaseModel):
    id: str
    name: str
    dose: str
    time: str
    injection: bool
    prescribed_by: str


class TaperStep(BaseModel):
    start: date
    end: date
    dose_mg: float
    current: bool


class BP(BaseModel):
    value: str
    when: str


class PatientListItem(BaseModel):
    id: str
    name: str
    initials: str
    age: int
    conditions: str
    review: Review
    review_reason: str
    next_visit: str
    last_evening_glucose: int | None
    adherence_pct: int
    my_role: Role
    open_alerts: int


class PatientDetail(PatientListItem):
    targets: Targets
    care_team: list[CareTeamMember]
    meds: list[Med]
    taper: list[TaperStep]
    taper_med: Med | None  # the steroid being tapered, with its prescriber
    bp: BP | None


class Event(ORM):
    id: int
    at: datetime
    kind: EventKind
    source: Source
    verified: bool
    data: dict


class EventIn(BaseModel):
    kind: EventKind
    source: Source
    at: datetime | None = None
    data: dict

    @model_validator(mode="after")
    def check_data(self) -> "EventIn":
        d = self.data
        need = {
            "dose": {"med_id", "status"},
            "injection": {"zone"},
            "reading": {"mg_dl", "context"},
            "meal": {"carbs_g", "sodium_mg", "kcal", "portion"},
            "question": {"text", "answered_with"},
        }[self.kind]
        missing = need - d.keys()
        if missing:
            raise ValueError(f"data is missing {sorted(missing)} for kind {self.kind}")
        if self.kind == "dose" and d["status"] not in ("taken", "missed"):
            raise ValueError("status must be taken or missed")
        if self.kind == "injection" and d["zone"] not in ZoneId.__args__:
            raise ValueError("unknown zone")
        if self.kind == "reading":
            if d["context"] not in ("fasting", "evening", "cgm"):
                raise ValueError("context must be fasting, evening or cgm")
            if not isinstance(d["mg_dl"], int) or not 10 <= d["mg_dl"] <= 600:
                raise ValueError("mg_dl must be an integer from 10 to 600")
        return self


class Alert(ORM):
    id: int
    at: datetime
    level: Literal["high", "mid", "info"]
    rule: str
    title: str
    text: str
    audience: list[Audience]
    for_clinicians: list[str]
    acknowledged_by: Clinician | None = Field(validation_alias="ack_clinician")
    # Per caller: true when the alert names this clinician or the whole care team.
    addressed_to_me: bool = False
    # Names of the clinicians it is addressed to; empty = the whole care team.
    sent_to: list[str] = []


class EventResult(BaseModel):
    event: Event
    alerts: list[Alert]


class Note(ORM):
    id: int
    at: datetime
    author: Clinician
    kind: Literal["note", "handoff"]
    to: Clinician | None
    text: str


class NoteIn(BaseModel):
    kind: Literal["note", "handoff"] = "note"
    text: str = Field(min_length=1, max_length=2000)
    to: str | None = None


class SummaryItem(BaseModel):
    text: str
    source: str


class Glucose(BaseModel):
    fasting: list[int]
    evening: list[int]
    cgm: list[int] | None


class DoseRow(BaseModel):
    med: Med
    cells: list[Cell]


class DoseGrid(BaseModel):
    days: list[str]
    rows: list[DoseRow]


class EmergencyCard(BaseModel):
    name: str
    age: int
    conditions: str
    blood_group: str
    allergies: str
    warnings: list[str]
    meds: list[str]
    doctor: Clinician
    contact_name: str
    contact_phone: str
    emergency_number: str = "190"
    approved_on: date


class Health(BaseModel):
    status: str
    today: date
