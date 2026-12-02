from datetime import date

from app import rules


def test_low_reading_fires_only_under_hypo():
    assert rules.low_reading(70, 70, "Dr. T") is None
    a = rules.low_reading(62, 70, "Dr. T")
    assert a.level == "high" and "62" in a.title and "family" in a.audience


def test_cgm_falling_projects_to_hypo():
    a = rules.cgm_falling([120, 118, 116, 105, 97, 90, 82], 63)
    assert a is not None and "min" in a.text
    assert rules.cgm_falling([120, 119, 118, 118, 117], 63) is None  # slow drift


def test_zone_overuse_needs_share_and_volume():
    assert rules.zone_overuse({"bellyL": 3, "armR": 0}) is None  # under 5 injections
    assert rules.zone_overuse({"bellyL": 2, "armR": 2, "thighL": 2}) is None
    a = rules.zone_overuse({"bellyL": 7, "armR": 1, "thighR": 2, "bellyR": 2, "thighL": 1})
    assert a.title == "Left belly used for 7 of 13 injections"


STEPS = [
    rules.Step(date(2026, 11, 30), date(2026, 12, 4), 20),
    rules.Step(date(2026, 12, 5), date(2026, 12, 8), 15),
    rules.Step(date(2026, 12, 9), date(2026, 12, 15), 10),
]


def test_taper_review_uses_latest_step_and_names_no_dose():
    a = rules.taper_insulin_review(STEPS, date(2026, 12, 9), "Insulin glargine", "18 units", None, "Prednisone", ["t", "g"])
    assert "15 to 10 mg on 09 Dec" in a.text and a.for_clinicians == ["t", "g"]
    assert a.text.count("units") == 1  # only the current dose, never a new one


def test_taper_review_silent_when_insulin_already_changed():
    assert rules.taper_insulin_review(STEPS, date(2026, 12, 9), "I", "16 units", date(2026, 12, 9), "P", []) is None


def test_taper_review_silent_when_step_is_old():
    assert rules.taper_insulin_review(STEPS, date(2026, 12, 20), "I", "18 units", None, "P", []) is None
