"""Checks the OCR value checks and confidence, without a model. Run: python -m unittest ocr/test_server.py"""
import json
import math
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import server  # noqa: E402


class CheckTest(unittest.TestCase):
    def test_good_values_pass(self):
        for fid, v in [
            ("met", "Metformine 1000 mg matin et soir"),
            ("ins", "Lantus 18 UI à 21h"),
            ("pred", "Prednisone 20→15→10→5 mg / sem."),
            ("born", "14/03/1958"),
            ("visit", "Vendredi 11/12/2026"),
            ("blood", "A+"),
            ("targets", "À jeun 90-150 ; post-prandial < 180 mg/dL"),
        ]:
            self.assertEqual(server.check(fid, v), [], f"{fid}: {v}")

    def test_bad_values_are_flagged(self):
        self.assertTrue(server.check("ins", "Lantus 180 UI"))  # implausible dose
        self.assertTrue(server.check("ins", "Lantus 18"))  # no unit
        self.assertTrue(server.check("met", "Metoprolol 50 mg"))  # not the expected drug
        self.assertTrue(server.check("born", "31/02/1958"))  # no such date
        self.assertTrue(server.check("blood", "A"))
        self.assertTrue(server.check("targets", "0,9 - 1,5 g/L"))
        self.assertEqual(server.check("allergy", ""), ["Not found on the page."])


class ConfidenceTest(unittest.TestCase):
    def test_lowest_token_in_the_value(self):
        content = json.dumps({"ins": {"value": "Lantus 18 UI", "box": [1, 2, 3, 4]}})
        toks, i = [], 0
        while i < len(content):  # one token per character, except an unsure "18"
            if content.startswith("18", i):
                toks.append({"token": "18", "logprob": math.log(0.6)})
                i += 2
            else:
                toks.append({"token": content[i], "logprob": math.log(0.99)})
                i += 1
        conf, _ = server.span_confidence(content, toks, "Lantus 18 UI", 0)
        self.assertAlmostEqual(conf, 0.6, places=3)

    def test_missing_value_has_no_confidence(self):
        self.assertEqual(server.span_confidence("{}", [], "", 0), (None, 0))


if __name__ == "__main__":
    unittest.main()


class ArabicTest(unittest.TestCase):
    def test_vowel_marks_the_page_does_not_have_are_removed(self):
        self.assertEqual(server.strip_marks("تحت الأَنَسُولِين"), "تحت الأنسولين")
        self.assertEqual(server.strip_marks("سكري النوع 2 (2014) ، تحت"), "سكري النوع 2 (2014)، تحت")

    def test_latin_text_is_unchanged(self):
        self.assertEqual(server.strip_marks("Lantus 18 UI à 21h"), "Lantus 18 UI à 21h")
