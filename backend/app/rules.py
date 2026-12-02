"""Rules engine. Pure functions: facts in, alert drafts out. No database, no AI.

Every threshold comes from the patient's clinician-set targets. No rule suggests a dose:
the strongest action is "review", addressed to a named clinician.
"""

from dataclasses import dataclass, field
from datetime import date, timedelta

ZONE_LABELS = {
    "armR": "Right arm",
    "armL": "Left arm",
    "bellyR": "Right belly",
    "bellyL": "Left belly",
    "thighR": "Right thigh",
    "thighL": "Left thigh",
}


@dataclass
class AlertDraft:
    level: str  # high | mid | info
    rule: str
    title: str
    text: str
    audience: list[str]
    for_clinicians: list[str] = field(default_factory=list)  # empty = whole care team


def low_reading(mg_dl: int, hypo: int, set_by_name: str) -> AlertDraft | None:
    if mg_dl >= hypo:
        return None
    return AlertDraft(
        level="high",
        rule="low_reading",
        title=f"Low sugar: {mg_dl} mg/dL",
        text=f"Below {hypo}, the limit set by {set_by_name}.",
        audience=["patient", "family", "clinician"],
    )


@dataclass
class CgmTrend:
    now: int
    rate: float  # mg/dL per minute, negative when falling
    minutes_to_hypo: int | None


def cgm_trend(values: list[int], hypo: int, step_min: int = 5) -> CgmTrend | None:
    """Slope over the last 15 minutes and a straight-line projection to the hypo limit."""
    span = 15 // step_min
    if len(values) <= span:
        return None
    now = values[-1]
    rate = (now - values[-1 - span]) / 15
    minutes = round((now - hypo) / -rate) if rate < 0 and now > hypo else None
    return CgmTrend(now=now, rate=rate, minutes_to_hypo=minutes)


def cgm_falling(values: list[int], hypo: int) -> AlertDraft | None:
    t = cgm_trend(values, hypo)
    if t is None or t.rate > -1 or t.minutes_to_hypo is None or t.minutes_to_hypo > 30:
        return None
    return AlertDraft(
        level="high",
        rule="cgm_falling",
        title=f"Sugar falling fast: {t.now} mg/dL",
        text=f"Falling {abs(t.rate):.1f} mg/dL per minute. At this rate, under {hypo} in about {t.minutes_to_hypo} min.",
        audience=["patient", "family", "clinician"],
    )


def dose_missed(med_name: str, time: str, injection: bool = False) -> AlertDraft:
    # A missed insulin dose changes glucose within hours, so the care team hears about it too.
    return AlertDraft(
        level="mid",
        rule="dose_missed",
        title=f"{med_name} not taken",
        text=f"The {time} dose was marked as not taken.",
        audience=["family", "clinician"] if injection else ["family"],
    )


def zone_overuse(counts: dict[str, int], share: float = 0.4, min_total: int = 5) -> AlertDraft | None:
    total = sum(counts.values())
    if total < min_total:
        return None
    zone, n = max(counts.items(), key=lambda kv: kv[1])
    if n / total <= share:
        return None
    return AlertDraft(
        level="mid",
        rule="zone_overuse",
        title=f"{ZONE_LABELS[zone]} used for {n} of {total} injections",
        text="One zone used this often raises the risk of lumps under the skin (lipohypertrophy). Consider examining it.",
        audience=["clinician"],
    )


@dataclass
class Step:
    start: date
    end: date
    dose_mg: float


def taper_insulin_review(
    steps: list[Step],
    today: date,
    insulin_name: str,
    insulin_dose: str,
    insulin_changed_on: date | None,
    steroid_name: str,
    notify: list[str],
) -> AlertDraft | None:
    """Steroid stepped down in the last 7 days while insulin stayed the same: ask the clinicians to review.

    Glucose usually falls as the steroid dose falls, so an unchanged insulin dose may become too high.
    The rule only flags it. The dose decision stays with the clinician.
    """
    ordered = sorted(steps, key=lambda s: s.start)
    for prev, cur in reversed(list(zip(ordered, ordered[1:]))):  # latest step first
        stepped_down = cur.dose_mg < prev.dose_mg
        recent = today - timedelta(days=7) <= cur.start <= today
        insulin_same = insulin_changed_on is None or insulin_changed_on < cur.start
        if stepped_down and recent and insulin_same:
            return AlertDraft(
                level="mid",
                rule="taper_insulin_review",
                title=f"{steroid_name} reduced, insulin unchanged",
                text=(
                    f"{steroid_name} went from {prev.dose_mg:g} to {cur.dose_mg:g} mg on "
                    f"{cur.start:%d %b}. {insulin_name} is still {insulin_dose}. Review insulin."
                ),
                audience=["clinician"],
                for_clinicians=notify,
            )
    return None
