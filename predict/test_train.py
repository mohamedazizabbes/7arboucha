"""Checks train.py on synthetic patients (no real data). Run: python -m unittest predict/test_train.py"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
import train  # noqa: E402


def patient(days: int, seed: int, low_nights: set[int], high_nights: frozenset[int] = frozenset()) -> pd.DataFrame:
    """CGM every 15 min around 140 mg/dL, insulin at 21:00 daily, dinner at 19:00 except on low nights."""
    rng = np.random.default_rng(seed)
    t = pd.date_range("2021-01-01", periods=days * 96, freq="15min")
    cgm = 140 + 20 * np.sin(np.arange(len(t)) / 96 * 2 * np.pi) + rng.normal(0, 8, len(t))
    insulin = [""] * len(t)
    diet = [""] * len(t)
    for d in range(days):
        insulin[d * 96 + 84] = "glargine 18 IU"
        if d in low_nights:
            cgm[d * 96 + 92: d * 96 + 100] = 55  # 23:00 to 01:00 under 70
            cgm[d * 96 + 28] = 85  # lower fasting-to-midday reading that day
        else:
            diet[d * 96 + 76] = "rice"
        if d in high_nights:
            cgm[d * 96 + 70: d * 96 + 90] = 270  # 17:30 to 22:30 over 250
    return pd.DataFrame({"Date": t, "CGM (mg / dl)": cgm.round(), "Dietary intake": diet, "Insulin dose - s.c.": insulin})


class NightsTest(unittest.TestCase):
    def test_labels_and_features(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "p1.xlsx"
            patient(4, 0, {1}).to_excel(p, index=False)
            rows = train.nights(train.load_patient(p))
        self.assertEqual(len(rows), 3)
        self.assertEqual([r["hypoTonight"] for r in rows], [0, 1, 0])
        self.assertEqual(rows[1]["noDinner"], 1)
        self.assertEqual(rows[0]["noDinner"], 0)
        self.assertEqual(rows[0]["insulinTonight"], 1)

    def test_training_writes_model(self):
        with tempfile.TemporaryDirectory() as d:
            for i in range(12):
                lows = {k for k in range(9) if (k + i) % 3 == 0}
                highs = frozenset(k for k in range(9) if (k + i) % 4 == 1 and k not in lows)
                patient(10, i, lows, highs).to_excel(Path(d) / f"p{i}.xlsx", index=False)
            out = Path(d) / "model.json"
            sys.argv = ["train.py", "--data", d, "--out", str(out)]
            train.main()
            model = json.loads(out.read_text(encoding="utf-8"))
        self.assertTrue(model["trained"])
        hypo = {f["name"]: f for f in model["models"]["hypoTonight"]["features"]}
        self.assertGreater(hypo["noDinner"]["w"], 0)
        self.assertTrue(hypo["noDinner"]["prior"])  # clinical weight, not learned
        self.assertNotIn("prior", hypo["lowestToday"])
        self.assertLess(hypo["lowestToday"]["w"], 0)
        self.assertTrue(hypo["prednisoneMg"]["prior"])
        self.assertGreater(model["metrics"]["hypoTonight"]["auroc_cv_by_patient"], 0.8)
        hyper = {f["name"]: f for f in model["models"]["hyperNext12h"]["features"]}
        self.assertGreater(hyper["highestToday"]["w"], 0)


if __name__ == "__main__":
    unittest.main()


class PatientIdTest(unittest.TestCase):
    def test_visits_of_one_person_share_an_id(self):
        self.assertEqual(train.patient_id(Path("2001_0_20201102.xlsx")), train.patient_id(Path("2001_1_20201117.xlsx")))

    def test_type1_and_mac_files_are_skipped(self):
        self.assertFalse(train.wanted(Path("data/Shanghai_T1DM/1001_0_20210730.xlsx")))
        self.assertFalse(train.wanted(Path("data/__MACOSX/Shanghai_T2DM/._2000_0_20201230.xlsx")))
        self.assertTrue(train.wanted(Path("data/Shanghai_T2DM/2000_0_20201230.xlsx")))
