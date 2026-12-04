"""Checks the OCR value checks and confidence, without a model. Run: python -m unittest ocr/test_server.py"""
import json
import math
import sys
import time
import urllib.error
import urllib.request
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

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


class MobileSessionTest(unittest.TestCase):
    def tearDown(self):
        with server.MOBILE_SESSIONS_LOCK:
            server.MOBILE_SESSIONS.clear()

    def test_mobile_scan_session_starts_waiting_and_can_be_deleted(self):
        session_id = server.create_mobile_session()
        self.assertEqual(server.mobile_session_state(session_id)["status"], "waiting")
        server.delete_mobile_session(session_id)
        self.assertIsNone(server.mobile_session_state(session_id))

    def test_expired_mobile_scan_session_is_not_available(self):
        session_id = server.create_mobile_session()
        with server.MOBILE_SESSIONS_LOCK:
            server.MOBILE_SESSIONS[session_id]["expires"] = 0
        self.assertIsNone(server.mobile_session_state(session_id))


class MobileScanApiTest(unittest.TestCase):
    def setUp(self):
        self.original_scan = server.scan
        server.scan = lambda image, backend: {
            "backend": backend,
            "model": "test-model",
            "ms": 10,
            "confidence": "test",
            "fields": [],
        }
        with server.MOBILE_SESSIONS_LOCK:
            server.MOBILE_SESSIONS.clear()
        self.http = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        self.thread = Thread(target=self.http.serve_forever)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.http.server_port}"

    def tearDown(self):
        self.http.shutdown()
        self.thread.join()
        self.http.server_close()
        server.scan = self.original_scan
        with server.MOBILE_SESSIONS_LOCK:
            server.MOBILE_SESSIONS.clear()

    def test_phone_upload_is_processed_once_and_available_to_computer(self):
        create = urllib.request.Request(f"{self.base}/mobile-session", method="POST")
        with urllib.request.urlopen(create) as response:
            session_id = json.loads(response.read())["sessionId"]

        photo = b"\xff\xd8\xfftest-photo"
        upload = urllib.request.Request(
            f"{self.base}/mobile-session/{session_id}/photo",
            data=photo,
            headers={"Content-Type": "image/jpeg"},
            method="POST",
        )
        with urllib.request.urlopen(upload) as response:
            self.assertEqual(response.status, 202)

        deadline = time.time() + 2
        state = None
        while time.time() < deadline:
            with urllib.request.urlopen(f"{self.base}/mobile-session/{session_id}") as response:
                state = json.loads(response.read())
            if state["status"] == "ready":
                break
            time.sleep(0.01)
        self.assertEqual(state["status"], "ready")
        self.assertEqual(state["result"]["backend"], "ollama")
        self.assertTrue(state["result"]["image"].startswith("data:image/jpeg;base64,"))

        with self.assertRaises(urllib.error.HTTPError) as conflict:
            urllib.request.urlopen(upload)
        self.assertEqual(conflict.exception.code, 409)
