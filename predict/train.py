"""
Trains the low-tonight and high-next-12-hours models and writes their weights to
frontend/src/rules/risk-model.json, which the app reads (rules/predict.ts).

Data: ShanghaiT2DM (Zhao et al., Sci Data 2023), 100 people with type 2 diabetes,
CGM every 15 minutes plus insulin and diet logs. Free on Figshare,
DOI 10.6084/m9.figshare.c.6310860. Put the per-patient Excel files in predict/data/.

The app has fingersticks, not a sensor, so the CGM is sampled at the times people
usually check (07:00, 11:30, 17:30, 21:00) to build the same features the app has.
Labels come from the full CGM:
  hypoTonight   two readings in a row under 70 mg/dL between 21:00 and 07:00
  hyperNext12h  any reading over 250 mg/dL between 21:00 and 09:00

Features the dataset does not hold or cannot teach (prednisone, missed metformin, portion
size, insulin without dinner) keep
their hand-set weights and are marked "prior" in the JSON.

Run:  python predict/train.py            (needs pandas, numpy, scikit-learn, openpyxl)
      python predict/train.py --dry-run  (prints metrics, writes nothing)
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
DATA = HERE / "data"
OUT = HERE.parent / "frontend" / "src" / "rules" / "risk-model.json"

SAMPLES = {"fasting": "07:00", "late_morning": "11:30", "pre_dinner": "17:30", "bedtime": "21:00"}
HYPO = 70
HYPER = 250

LEARNED = {
    # insulinTonight and noDinner stay clinical priors: the data is mostly hospital stays with
    # served meals (2% of nights skip dinner), and fitted on it they came out near 0 or negative,
    # the opposite of the known mechanism (basal insulin with no food lowers sugar overnight).
    "hypoTonight": ["lowestToday", "fasting", "daytimeLow"],
    "hyperNext12h": ["highestToday", "fasting", "eveningMean3d"],
}


def find_col(df: pd.DataFrame, *words: str) -> str | None:
    for c in df.columns:
        name = str(c).lower().replace(" ", "")
        if all(w in name for w in words):
            return c
    return None


def filled(col: pd.Series) -> pd.Series:
    return col.notna() & (col.astype(str).str.strip().isin(["", "nan", "0"]) == False)  # noqa: E712


def load_patient(path: Path) -> pd.DataFrame:
    """One patient's timeline: time, cgm (mg/dL), insulin (bool), meal (bool)."""
    raw = pd.read_excel(path)
    t, cgm = find_col(raw, "date"), find_col(raw, "cgm")
    if t is None or cgm is None:
        raise ValueError(f"{path.name}: no Date or CGM column")
    ins = find_col(raw, "insulin", "s.c")
    diet = find_col(raw, "dietary")
    df = pd.DataFrame({
        "time": pd.to_datetime(raw[t]),
        "cgm": pd.to_numeric(raw[cgm], errors="coerce"),
        "insulin": filled(raw[ins]) if ins else False,
        "meal": filled(raw[diet]) if diet else False,
    })
    return df.sort_values("time").reset_index(drop=True)


def at(df: pd.DataFrame, when: pd.Timestamp) -> float | None:
    """The CGM value closest to `when`, within 20 minutes, as a fingerstick would read it."""
    s = df.dropna(subset=["cgm"])
    if s.empty:
        return None
    i = (s["time"] - when).abs().idxmin()
    return float(s.at[i, "cgm"]) if abs(s.at[i, "time"] - when) <= pd.Timedelta(minutes=20) else None


def nights(df: pd.DataFrame) -> list[dict]:
    """One row per night: app-style features from the day, labels from the CGM after 21:00."""
    rows = []
    days = [pd.Timestamp(d) for d in sorted(df["time"].dt.normalize().unique())]

    def win(day: pd.Timestamp, a: float, b: float) -> pd.DataFrame:
        return df[(df["time"] >= day + pd.Timedelta(hours=a)) & (df["time"] < day + pd.Timedelta(hours=b))]

    def stick(day: pd.Timestamp, hhmm: str) -> float | None:
        h, m = map(int, hhmm.split(":"))
        return at(df, day + pd.Timedelta(hours=h, minutes=m))

    for k, day in enumerate(days[:-1]):
        sticks = {n: stick(day, v) for n, v in SAMPLES.items()}
        vals = [v for v in sticks.values() if v is not None]
        if sticks["fasting"] is None or len(vals) < 2:
            continue
        evening = [v for v in (stick(d, "21:00") for d in days[max(0, k - 2): k + 1]) if v is not None]
        insulin = bool(win(day, 18, 23)["insulin"].any())
        dinner = bool(win(day, 17, 21)["meal"].any())
        night = win(day, 21, 31)["cgm"].dropna().to_numpy()
        after = win(day, 21, 33)["cgm"].dropna().to_numpy()
        if len(night) < 8:
            continue
        low = night < HYPO
        rows.append({
            "lowestToday": min(vals),
            "highestToday": max(vals),
            "fasting": sticks["fasting"],
            "eveningMean3d": float(np.mean(evening)) if evening else sticks["fasting"],
            "daytimeLow": int(any(v < HYPO for v in vals)),
            "insulinTonight": int(insulin),
            "noDinner": int(insulin and not dinner),
            "hypoTonight": int(bool(np.any(low[1:] & low[:-1]))),
            "hyperNext12h": int(bool(np.any(after > HYPER))),
        })
    return rows


def fit(table: pd.DataFrame, target: str, prior: dict) -> tuple[dict, dict]:
    """Logistic regression on standardised features; AUROC from cross-validation grouped by patient."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import roc_auc_score
    from sklearn.model_selection import GroupKFold

    cols = LEARNED[target]
    X, y, g = table[cols].to_numpy(float), table[target].to_numpy(int), table["patient"].to_numpy()
    mean, sd = X.mean(0), X.std(0)
    sd[sd == 0] = 1
    Z = (X - mean) / sd
    events = int(y.sum())
    metrics: dict = {"nights": int(len(y)), "patients": int(len(set(g))), "events": events}
    if events < 10 or events == len(y):
        raise SystemExit(f"{target}: {events} events in {len(y)} nights, too few to train")
    oof = np.full(len(y), y.mean())
    for tr, te in GroupKFold(min(5, len(set(g)))).split(Z, y, g):
        if len(set(y[tr])) == 2:
            oof[te] = LogisticRegression(max_iter=1000).fit(Z[tr], y[tr]).predict_proba(Z[te])[:, 1]
    metrics["auroc_cv_by_patient"] = round(float(roc_auc_score(y, oof)), 3)
    lr = LogisticRegression(max_iter=1000).fit(Z, y)
    learned = {c: (float(m), float(s), float(w)) for c, m, s, w in zip(cols, mean, sd, lr.coef_[0])}
    feats = []
    for f in prior["features"]:
        if f["name"] in learned:
            m, s, w = learned[f["name"]]
            feats.append({"name": f["name"], "mean": round(m, 2), "sd": round(s, 2), "w": round(w, 3)})
        else:
            feats.append({**f, "prior": True})
    return {**prior, "bias": round(float(lr.intercept_[0]), 3), "features": feats}, metrics


def wanted(p: Path) -> bool:
    """Type 2 files only (the app's patients), no summary sheet, no macOS resource forks."""
    return "T1DM" not in str(p) and "__MACOSX" not in p.parts and not p.name.startswith("._") and "summary" not in p.name.lower()


def patient_id(p: Path) -> str:
    """2001_0_20201102.xlsx and 2001_1_20201117.xlsx are the same person: cross-validation must keep them together."""
    return p.name.split("_")[0]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", type=Path, default=DATA)
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    files = sorted(p for p in args.data.rglob("*.xls*") if wanted(p))
    if not files:
        sys.exit(f"No Excel files in {args.data}. Download ShanghaiT2DM first, see the top of this file.")
    rows = []
    for f in files:
        try:
            rows += [{**r, "patient": patient_id(f)} for r in nights(load_patient(f))]
        except ValueError as e:
            print(f"skip {e}")
    table = pd.DataFrame(rows)
    model = json.loads(OUT.read_text(encoding="utf-8"))
    report = {}
    for target in LEARNED:
        model["models"][target], report[target] = fit(table, target, model["models"][target])
    model["trained"] = True
    model["source"] = "Logistic regression trained on ShanghaiT2DM with predict/train.py; CGM sampled at fingerstick times."
    model["metrics"] = report
    print(json.dumps(report, indent=2))
    if not args.dry_run:
        args.out.write_text(json.dumps(model, indent=2) + "\n", encoding="utf-8")
        print(f"wrote {args.out}")


if __name__ == "__main__":
    main()
