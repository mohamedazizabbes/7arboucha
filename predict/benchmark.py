"""
Compares several models on the same nights as train.py, with the same patient-grouped
cross-validation, and reports more than AUC: precision-recall AUC, recall, precision, F1,
specificity and Brier score, at the app's own alert thresholds (amber 0.2, red 0.5).

Why these metrics
  AUROC      ranking quality over all thresholds; can look good when events are rare.
  PR-AUC     average precision; honest when events are rare (a random model scores the event rate).
  recall     share of real lows/highs that got an alert. Missing a night low is the costly error.
  precision  share of alerts that were real. Too low and families stop trusting alerts.
  F1         balance of the two at one threshold.
  Brier      calibration: is "30%" really 30%? The app shows percentages, so this matters.

Run:  python predict/benchmark.py       (writes reports/ml-benchmark.md and .json)
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import train  # noqa: E402

REPORTS = HERE.parent / "reports"
CACHE = HERE / "data" / "nights.csv"
ALL = ["lowestToday", "highestToday", "fasting", "eveningMean3d", "daytimeLow", "insulinTonight", "noDinner"]
THRESHOLDS = {"amber": 0.2, "red": 0.5}


def table() -> pd.DataFrame:
    if CACHE.exists():
        return pd.read_csv(CACHE)
    files = sorted(p for p in train.DATA.rglob("*.xls*") if train.wanted(p))
    if not files:
        sys.exit("No ShanghaiT2DM files in predict/data. See predict/train.py.")
    rows = []
    for f in files:
        try:
            rows += [{**r, "patient": train.patient_id(f)} for r in train.nights(train.load_patient(f))]
        except ValueError as e:
            print(f"skip {e}")
    t = pd.DataFrame(rows)
    t.to_csv(CACHE, index=False)
    return t


def models():
    from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.neighbors import KNeighborsClassifier
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import StandardScaler
    from sklearn.svm import SVC

    out = {
        "Logistic regression (app)": lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
        "Logistic regression, balanced": lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, class_weight="balanced")),
        "Random forest": lambda: RandomForestClassifier(n_estimators=300, min_samples_leaf=10, random_state=0, n_jobs=-1),
        "Gradient boosting": lambda: HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=200, random_state=0),
        "SVM (RBF)": lambda: make_pipeline(StandardScaler(), SVC(probability=True, random_state=0)),
        "k nearest neighbours": lambda: make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=25)),
    }
    try:
        from xgboost import XGBClassifier

        out["XGBoost"] = lambda: XGBClassifier(n_estimators=200, max_depth=3, learning_rate=0.05, eval_metric="logloss", random_state=0)
    except ImportError:
        pass
    return out


def scores(y: np.ndarray, p: np.ndarray) -> dict:
    from sklearn.metrics import average_precision_score, brier_score_loss, roc_auc_score

    out = {"auroc": roc_auc_score(y, p), "prauc": average_precision_score(y, p), "brier": brier_score_loss(y, p)}
    for name, th in THRESHOLDS.items():
        a = p >= th
        tp, fp = int((a & (y == 1)).sum()), int((a & (y == 0)).sum())
        fn, tn = int((~a & (y == 1)).sum()), int((~a & (y == 0)).sum())
        rec = tp / (tp + fn) if tp + fn else 0.0
        prec = tp / (tp + fp) if tp + fp else 0.0
        out[name] = {"recall": rec, "precision": prec, "f1": 2 * prec * rec / (prec + rec) if prec + rec else 0.0,
                     "specificity": tn / (tn + fp) if tn + fp else 0.0, "alertsPer100Nights": 100 * (tp + fp) / len(y)}
    return out


def cross_val(make, X: np.ndarray, y: np.ndarray, g: np.ndarray) -> tuple[np.ndarray, float]:
    from sklearn.model_selection import GroupKFold

    oof = np.full(len(y), y.mean())
    t0 = time.perf_counter()
    for tr, te in GroupKFold(5).split(X, y, g):
        if len(set(y[tr])) == 2:
            oof[te] = make().fit(X[tr], y[tr]).predict_proba(X[te])[:, 1]
    return oof, (time.perf_counter() - t0) * 1000


def main() -> None:
    t = table()
    g = t["patient"].to_numpy()
    result: dict = {"data": {"nights": len(t), "patients": int(len(set(g)))}, "targets": {}}
    for target, learned in train.LEARNED.items():
        y = t[target].to_numpy(int)
        res = {}
        # Baseline without a model: the day's lowest (or highest) fingerstick, scaled to 0..1.
        raw = t["lowestToday"].to_numpy(float) if target == "hypoTonight" else t["highestToday"].to_numpy(float)
        base = (raw.max() - raw) / np.ptp(raw) if target == "hypoTonight" else (raw - raw.min()) / np.ptp(raw)
        res["Rule: one reading, no model"] = {**scores(y, base), "features": 1, "cvMs": 0}
        for feats_name, cols in (("app features", learned), ("all features", ALL)):
            X = t[cols].to_numpy(float)
            for name, make in models().items():
                oof, ms = cross_val(make, X, y, g)
                res[f"{name} [{feats_name}]"] = {**scores(y, oof), "features": len(cols), "cvMs": round(ms)}
        # Operating point for the app's model: the highest threshold that still catches 80% of events.
        from sklearn.metrics import precision_recall_curve

        oof, _ = cross_val(models()["Logistic regression (app)"], t[learned].to_numpy(float), y, g)
        prec, rec, th = precision_recall_curve(y, oof)
        ok = [i for i in range(len(th)) if rec[i] >= 0.8]
        i = ok[-1]
        op = {"threshold": float(th[i]), "recall": float(rec[i]), "precision": float(prec[i]),
              "alertsPer100Nights": float(100 * (oof >= th[i]).mean())}
        result["targets"][target] = {"events": int(y.sum()), "eventRate": float(y.mean()), "models": res, "recall80": op}
    REPORTS.mkdir(exist_ok=True)
    (REPORTS / "ml-benchmark.json").write_text(json.dumps(result, indent=2, default=float) + "\n", encoding="utf-8")
    (REPORTS / "ml-benchmark.md").write_text(markdown(result), encoding="utf-8")
    print(markdown(result))


def markdown(r: dict) -> str:
    f = lambda v: f"{v:.3f}"  # noqa: E731
    lines = [
        "# Risk model benchmark",
        "",
        f"ShanghaiT2DM, {r['data']['nights']} nights from {r['data']['patients']} people with type 2 diabetes. "
        "5-fold cross-validation grouped by patient: a person is never in training and test at once. "
        "Generated by `predict/benchmark.py`.",
        "",
        "Thresholds are the app's: amber at 20% (family is told), red at 50%. Sorted by PR-AUC.",
        "",
    ]
    names = {"hypoTonight": "Low tonight (under 70 mg/dL)", "hyperNext12h": "High in the next 12 hours (over 250 mg/dL)"}
    for target, d in r["targets"].items():
        lines += [f"## {names[target]}", "",
                  f"{d['events']} events, {100 * d['eventRate']:.1f}% of nights. A random model has PR-AUC {d['eventRate']:.3f}.", "",
                  "| Model | AUROC | PR-AUC | Brier | Recall @20% | Precision @20% | F1 @20% | Alerts per 100 nights @20% | F1 @50% |",
                  "|---|---|---|---|---|---|---|---|---|"]
        for name, m in sorted(d["models"].items(), key=lambda kv: -kv[1]["prauc"]):
            a, red = m["amber"], m["red"]
            lines.append(f"| {name} | {f(m['auroc'])} | {f(m['prauc'])} | {f(m['brier'])} | {f(a['recall'])} | "
                         f"{f(a['precision'])} | {f(a['f1'])} | {a['alertsPer100Nights']:.1f} | {f(red['f1'])} |")
        op = d["recall80"]
        lines += ["", f"To catch 80% of events with the app's model, alert from {100 * op['threshold']:.1f}%: "
                  f"precision {f(op['precision'])}, {op['alertsPer100Nights']:.1f} alerts per 100 nights.", ""]
    return "\n".join(lines)


if __name__ == "__main__":
    main()
